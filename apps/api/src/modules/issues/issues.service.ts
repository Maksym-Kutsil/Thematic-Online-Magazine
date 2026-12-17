import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Article } from '../articles/entities/article.entity.js';
import { ArticleStatus } from '../articles/entities/article-status.enum.js';
import { Category } from '../categories/entities/category.entity.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { buildIssueTree } from './composite/build-issue-tree.js';
import { CreateMonthlyIssueDto } from './dto/create-monthly-issue.dto.js';
import { UpdateIssueDto } from './dto/update-issue.dto.js';
import { Issue } from './entities/issue.entity.js';
import { SpecialIssueBuilder } from './builder/special-issue-builder.js';
import { SpecialIssueDirector } from './builder/special-issue-director.js';

export interface IssueRubricView {
  title: string;
  articleCount: number;
  articles: { id: string; slug: string; title: string; excerpt: string | null }[];
}

export interface IssueDetailView {
  title: string;
  description: string | null;
  coverImageUrl: string | null;
  publishedAt: Date | null;
  totalArticles: number;
  rubrics: IssueRubricView[];
}

@Injectable()
export class IssuesService {
  constructor(
    @InjectRepository(Issue) private readonly issuesRepository: Repository<Issue>,
    @InjectRepository(Article) private readonly articlesRepository: Repository<Article>,
    @InjectRepository(Category) private readonly categoriesRepository: Repository<Category>,
    private readonly notifications: NotificationsService,
  ) {}

  list(): Promise<Issue[]> {
    return this.issuesRepository.find({ order: { publishedAt: 'DESC' } });
  }

  /** Uses the Composite tree (Issue -> Rubric -> Article) to render the table of contents. */
  async getDetail(slug: string): Promise<IssueDetailView> {
    const issue = await this.findBySlugOrFail(slug);
    const articles = await this.articlesRepository.find({
      where: { issueId: issue.id, status: ArticleStatus.PUBLISHED },
    });
    const categories = await this.categoriesRepository.find();
    const categoriesById = new Map(categories.map((category) => [category.id, category]));

    const issueNode = buildIssueTree(issue, articles, categoriesById);
    const rubrics: IssueRubricView[] = issueNode.getChildren().map((rubricNode) => ({
      title: rubricNode.getTitle(),
      articleCount: rubricNode.countArticles(),
      articles: rubricNode.collectArticles().map((article) => ({
        id: article.id,
        slug: article.slug,
        title: article.title,
        excerpt: article.excerpt,
      })),
    }));

    return {
      title: issueNode.getTitle(),
      description: issue.description,
      coverImageUrl: issue.coverImageUrl,
      publishedAt: issue.publishedAt,
      totalArticles: issueNode.countArticles(),
      rubrics,
    };
  }

  /** Builder (GoF): assembles the blueprint, then persists it and assigns the chosen articles. */
  async createMonthlyIssue(dto: CreateMonthlyIssueDto): Promise<Issue> {
    const builder = new SpecialIssueBuilder();
    const director = new SpecialIssueDirector();
    const blueprint = director.buildMonthlyIssue(builder, {
      year: dto.year,
      month: dto.month,
      description: dto.description ?? null,
      coverImageUrl: dto.coverImageUrl ?? null,
      publishNow: dto.publishNow ?? false,
      sections: dto.sections.map((section) => ({ categoryId: section.categoryId, articleIds: section.articleIds })),
    });

    const alreadyExists = await this.issuesRepository.existsBy({ slug: blueprint.slug });
    if (alreadyExists) {
      throw new ConflictException(`Issue "${blueprint.slug}" already exists`);
    }

    for (const section of blueprint.sections) {
      const articles = await this.articlesRepository.findBy({ id: In(section.articleIds) });
      if (articles.length !== section.articleIds.length) {
        throw new BadRequestException('One or more article IDs do not exist');
      }
      const mismatched = articles.find((article) => article.categoryId !== section.categoryId);
      if (mismatched) {
        throw new BadRequestException(
          `Article ${mismatched.id} does not belong to category ${section.categoryId}`,
        );
      }
    }

    const issue = await this.issuesRepository.save(
      this.issuesRepository.create({
        title: blueprint.title,
        slug: blueprint.slug,
        description: blueprint.description,
        coverImageUrl: blueprint.coverImageUrl,
        publishedAt: blueprint.publishedAt,
      }),
    );

    const allArticleIds = blueprint.sections.flatMap((section) => section.articleIds);
    if (allArticleIds.length > 0) {
      await this.articlesRepository.update({ id: In(allArticleIds) }, { issueId: issue.id });
    }

    /** Observer (GoF): announce the new issue to subscribers as soon as it's published. */
    if (issue.publishedAt) {
      this.notifications.publish({
        type: 'issue-published',
        issueTitle: issue.title,
        issueSlug: issue.slug,
      });
    }

    return issue;
  }

  async update(id: string, dto: UpdateIssueDto): Promise<Issue> {
    const issue = await this.findByIdOrFail(id);
    Object.assign(issue, {
      ...(dto.title !== undefined && { title: dto.title }),
      ...(dto.description !== undefined && { description: dto.description }),
      ...(dto.coverImageUrl !== undefined && { coverImageUrl: dto.coverImageUrl }),
    });
    return this.issuesRepository.save(issue);
  }

  async remove(id: string): Promise<void> {
    const issue = await this.findByIdOrFail(id);
    await this.issuesRepository.remove(issue);
  }

  private async findBySlugOrFail(slug: string): Promise<Issue> {
    const issue = await this.issuesRepository.findOneBy({ slug });
    if (!issue) {
      throw new NotFoundException('Issue not found');
    }
    return issue;
  }

  private async findByIdOrFail(id: string): Promise<Issue> {
    const issue = await this.issuesRepository.findOneBy({ id });
    if (!issue) {
      throw new NotFoundException('Issue not found');
    }
    return issue;
  }
}
