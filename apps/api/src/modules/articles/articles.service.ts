import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdCampaign } from '../ads/entities/ad-campaign.entity.js';
import { AdCampaignPlacement } from '../ads/entities/ad-campaign-placement.enum.js';
import { AdSelector } from '../ads/strategy/ad-selector.js';
import { RandomAdSelectionStrategy } from '../ads/strategy/random-ad-selection-strategy.js';
import { Category } from '../categories/entities/category.entity.js';
import { Poll } from '../interactive/entities/poll.entity.js';
import { Quiz } from '../interactive/entities/quiz.entity.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { MostPopularRecommendationStrategy } from '../recommendations/strategy/most-popular-recommendation-strategy.js';
import { RecommendationEngine } from '../recommendations/strategy/recommendation-engine.js';
import { SameCategoryRecommendationStrategy } from '../recommendations/strategy/same-category-recommendation-strategy.js';
import { AccessPolicyFactory } from '../subscriptions/access-policy/access-policy-factory.js';
import { Subscription } from '../subscriptions/entities/subscription.entity.js';
import { SubscriptionPlan } from '../subscriptions/entities/subscription-plan.enum.js';
import { SubscriptionStatus } from '../subscriptions/entities/subscription-status.enum.js';
import { UserRole } from '../users/entities/user-role.enum.js';
import { AdInjectingDecorator } from './content/ad-injecting-decorator.js';
import type { ArticleView, ArticleViewPayload } from './content/article-view.interface.js';
import { ContentFactory } from './content/content-factory.js';
import { PremiumContentProxy } from './content/premium-content-proxy.js';
import { SponsorLabelDecorator } from './content/sponsor-label-decorator.js';
import { getSocialShareAdapters } from './share/social-share-registry.js';
import { CreateArticleDto } from './dto/create-article.dto.js';
import type { ArticleTransitionAction } from './dto/transition-article-status.dto.js';
import { UpdateArticleDto } from './dto/update-article.dto.js';
import { Article } from './entities/article.entity.js';
import { ArticleAccessLevel } from './entities/article-access-level.enum.js';
import { ArticleStatus } from './entities/article-status.enum.js';
import { ArticleLifecycle } from './lifecycle/article-lifecycle.js';
import { InvalidArticleTransitionError } from './lifecycle/invalid-article-transition.error.js';

@Injectable()
export class ArticlesService {
  private readonly adSelector = new AdSelector(new RandomAdSelectionStrategy());

  constructor(
    @InjectRepository(Article) private readonly articlesRepository: Repository<Article>,
    @InjectRepository(Category) private readonly categoriesRepository: Repository<Category>,
    @InjectRepository(Poll) private readonly pollsRepository: Repository<Poll>,
    @InjectRepository(Quiz) private readonly quizzesRepository: Repository<Quiz>,
    @InjectRepository(Subscription) private readonly subscriptionsRepository: Repository<Subscription>,
    @InjectRepository(AdCampaign) private readonly adCampaignsRepository: Repository<AdCampaign>,
    private readonly notifications: NotificationsService,
  ) {}

  async listPublished(categorySlug?: string): Promise<Article[]> {
    const query = this.articlesRepository
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.category', 'category')
      .where('article.status = :status', { status: ArticleStatus.PUBLISHED })
      .orderBy('article.publishedAt', 'DESC');

    if (categorySlug) {
      query.andWhere('category.slug = :categorySlug', { categorySlug });
    }

    return query.getMany();
  }

  /** Admin sees every article regardless of status; an author only sees their own. */
  async listForAdmin(currentUser: { id: string; role: UserRole }): Promise<Article[]> {
    const query = this.articlesRepository
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.category', 'category')
      .orderBy('article.createdAt', 'DESC');

    if (currentUser.role !== UserRole.ADMIN) {
      query.where('article.authorId = :authorId', { authorId: currentUser.id });
    }

    return query.getMany();
  }

  async create(authorId: string, dto: CreateArticleDto): Promise<Article> {
    await this.assertCategoryExists(dto.categoryId);
    const article = this.articlesRepository.create({
      title: dto.title,
      slug: dto.slug,
      excerpt: dto.excerpt ?? null,
      body: dto.body,
      accessLevel: dto.accessLevel,
      categoryId: dto.categoryId,
      issueId: dto.issueId ?? null,
      authorId,
      status: ArticleStatus.DRAFT,
    });
    return this.articlesRepository.save(article);
  }

  async update(
    id: string,
    dto: UpdateArticleDto,
    currentUser: { id: string; role: UserRole },
  ): Promise<Article> {
    const article = await this.findByIdOrFail(id);
    this.assertCanModify(article, currentUser);

    if (dto.categoryId) {
      await this.assertCategoryExists(dto.categoryId);
    }

    Object.assign(article, {
      ...(dto.title !== undefined && { title: dto.title }),
      ...(dto.excerpt !== undefined && { excerpt: dto.excerpt }),
      ...(dto.body !== undefined && { body: dto.body }),
      ...(dto.accessLevel !== undefined && { accessLevel: dto.accessLevel }),
      ...(dto.categoryId !== undefined && { categoryId: dto.categoryId }),
      ...(dto.issueId !== undefined && { issueId: dto.issueId }),
    });

    return this.articlesRepository.save(article);
  }

  async transitionStatus(
    id: string,
    action: ArticleTransitionAction,
    currentUser: { id: string; role: UserRole },
  ): Promise<Article> {
    const article = await this.findByIdOrFail(id);
    this.assertCanModify(article, currentUser);

    const lifecycle = ArticleLifecycle.fromStatus(article.status);
    try {
      switch (action) {
        case 'submit-for-review':
          lifecycle.submitForReview();
          break;
        case 'publish':
          lifecycle.publish();
          break;
        case 'archive':
          lifecycle.archive();
          break;
        case 'revert-to-draft':
          lifecycle.revertToDraft();
          break;
      }
    } catch (error) {
      if (error instanceof InvalidArticleTransitionError) {
        throw new BadRequestException(error.message);
      }
      throw error;
    }

    article.status = lifecycle.status;
    const isFirstPublish = article.status === ArticleStatus.PUBLISHED && !article.publishedAt;
    if (isFirstPublish) {
      article.publishedAt = new Date();
    }

    const saved = await this.articlesRepository.save(article);

    /** Observer (GoF): announce freshly published exclusive content to subscribers. */
    if (isFirstPublish && saved.accessLevel === ArticleAccessLevel.PREMIUM) {
      this.notifications.publish({
        type: 'exclusive-content',
        articleTitle: saved.title,
        articleSlug: saved.slug,
      });
    }

    return saved;
  }

  async remove(id: string, currentUser: { id: string; role: UserRole }): Promise<void> {
    const article = await this.findByIdOrFail(id);
    this.assertCanModify(article, currentUser);
    await this.articlesRepository.remove(article);
  }

  /**
   * The "patterns working together" scenario: Factory Method builds the
   * content view, Strategy resolves the viewer's access policy, Proxy
   * guards premium content, Decorator layers ads and a sponsor label.
   */
  async read(slug: string, viewerUserId?: string): Promise<ArticleViewPayload> {
    const article = await this.articlesRepository.findOne({ where: { slug }, relations: { media: true } });
    if (!article) {
      throw new NotFoundException('Article not found');
    }

    const [poll, quiz] = await Promise.all([
      this.pollsRepository.findOne({ where: { articleId: article.id }, relations: { options: true } }),
      this.quizzesRepository.findOne({
        where: { articleId: article.id },
        relations: { questions: { options: true } },
      }),
    ]);

    const baseView: ArticleView = ContentFactory.createFor({ article, poll, quiz });

    const plan = await this.resolveViewerPlan(viewerUserId);
    const accessPolicy = AccessPolicyFactory.createFor(plan);
    const guardedView: ArticleView = new PremiumContentProxy(
      baseView,
      { id: article.id, kind: this.describeKind(poll, quiz), title: article.title, excerpt: article.excerpt, accessLevel: article.accessLevel },
      accessPolicy,
    );

    const decoratedView = await this.applyAdDecorators(guardedView);

    await this.articlesRepository.increment({ id: article.id }, 'viewsCount', 1);

    return decoratedView.render();
  }

  /**
   * Strategy (GoF): tries the same-category algorithm first, then swaps the
   * engine's strategy at runtime to top up with the most-popular algorithm
   * if the current rubric doesn't have enough other articles.
   */
  async getRecommendations(slug: string, limit = 4): Promise<Article[]> {
    const current = await this.articlesRepository.findOneBy({ slug });
    if (!current) {
      throw new NotFoundException('Article not found');
    }

    const candidates = await this.articlesRepository.find({
      where: { status: ArticleStatus.PUBLISHED },
      relations: { category: true },
    });

    const engine = new RecommendationEngine(new SameCategoryRecommendationStrategy());
    const sameCategory = engine.recommend(candidates, { currentArticle: current, limit });
    if (sameCategory.length >= limit) {
      return sameCategory;
    }

    engine.setStrategy(new MostPopularRecommendationStrategy());
    const excludeIds = new Set([current.id, ...sameCategory.map((article) => article.id)]);
    const remaining = candidates.filter((article) => !excludeIds.has(article.id));
    const topUp = engine.recommend(remaining, { currentArticle: current, limit: limit - sameCategory.length });

    return [...sameCategory, ...topUp];
  }

  /** Adapter (GoF): same share() call across Facebook/X/Telegram's incompatible SDKs. */
  async getShareLinks(slug: string, url: string): Promise<Record<string, string>> {
    const article = await this.articlesRepository.findOneBy({ slug });
    if (!article) {
      throw new NotFoundException('Article not found');
    }

    const payload = { title: article.title, url, summary: article.excerpt ?? undefined };
    const links: Record<string, string> = {};
    for (const adapter of getSocialShareAdapters()) {
      links[adapter.network] = adapter.share(payload).shareUrl;
    }
    return links;
  }

  private async applyAdDecorators(view: ArticleView): Promise<ArticleView> {
    const campaigns = await this.adCampaignsRepository.find({
      where: { isActive: true, placement: AdCampaignPlacement.ARTICLE_INLINE },
      relations: { partner: true },
    });
    const campaign = this.adSelector.select(campaigns, { placement: AdCampaignPlacement.ARTICLE_INLINE });
    if (!campaign) {
      return view;
    }

    const withAd = new AdInjectingDecorator(view, {
      campaignId: campaign.id,
      creativeUrl: campaign.creativeUrl,
      targetUrl: campaign.targetUrl,
    });
    return new SponsorLabelDecorator(withAd, campaign.partner.name);
  }

  private describeKind(poll: Poll | null, quiz: Quiz | null): ArticleViewPayload['kind'] {
    if (quiz) return 'quiz';
    if (poll) return 'poll';
    return 'article';
  }

  private async resolveViewerPlan(userId?: string): Promise<SubscriptionPlan> {
    if (!userId) {
      return SubscriptionPlan.FREE;
    }
    const activeSubscription = await this.subscriptionsRepository.findOne({
      where: { userId, status: SubscriptionStatus.ACTIVE, plan: SubscriptionPlan.PREMIUM },
    });
    return activeSubscription ? SubscriptionPlan.PREMIUM : SubscriptionPlan.FREE;
  }

  private async findByIdOrFail(id: string): Promise<Article> {
    const article = await this.articlesRepository.findOneBy({ id });
    if (!article) {
      throw new NotFoundException('Article not found');
    }
    return article;
  }

  private assertCanModify(article: Article, currentUser: { id: string; role: UserRole }): void {
    if (currentUser.role === UserRole.ADMIN) {
      return;
    }
    if (article.authorId !== currentUser.id) {
      throw new ForbiddenException('You can only modify your own articles');
    }
  }

  private async assertCategoryExists(categoryId: string): Promise<void> {
    const exists = await this.categoriesRepository.existsBy({ id: categoryId });
    if (!exists) {
      throw new BadRequestException(`Category ${categoryId} does not exist`);
    }
  }
}
