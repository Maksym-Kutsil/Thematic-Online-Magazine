import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Article } from '../articles/entities/article.entity.js';
import { UserRole } from '../users/entities/user-role.enum.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { Comment } from './entities/comment.entity.js';
import { CommentStatus } from './entities/comment-status.enum.js';
import { buildModerationChain } from './moderation/build-moderation-chain.js';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment) private readonly commentsRepository: Repository<Comment>,
    @InjectRepository(Article) private readonly articlesRepository: Repository<Article>,
  ) {}

  async listForArticle(articleId: string): Promise<Comment[]> {
    return this.commentsRepository.find({
      where: { articleId, status: CommentStatus.APPROVED },
      order: { createdAt: 'ASC' },
    });
  }

  /** Admin moderation queue: every comment, optionally filtered by status. */
  async listModerationQueue(status?: CommentStatus): Promise<(Comment & { articleTitle: string })[]> {
    const query = this.commentsRepository
      .createQueryBuilder('comment')
      .leftJoin('comment.article', 'article')
      .addSelect('article.title', 'article_title')
      .orderBy('comment.createdAt', 'DESC');

    if (status) {
      query.where('comment.status = :status', { status });
    }

    const { entities, raw } = await query.getRawAndEntities();
    return entities.map((comment, index) =>
      Object.assign(comment, { articleTitle: raw[index].article_title as string }),
    );
  }

  async create(userId: string, dto: CreateCommentDto): Promise<Comment> {
    const articleExists = await this.articlesRepository.existsBy({ id: dto.articleId });
    if (!articleExists) {
      throw new NotFoundException('Article not found');
    }

    const chain = buildModerationChain();
    const moderation = chain.handle({ commentBody: dto.body });

    const comment = this.commentsRepository.create({
      articleId: dto.articleId,
      userId,
      parentId: dto.parentId ?? null,
      body: dto.body,
      status: moderation.status,
    });
    return this.commentsRepository.save(comment);
  }

  async moderate(id: string, status: CommentStatus): Promise<Comment> {
    const comment = await this.findByIdOrFail(id);
    comment.status = status;
    return this.commentsRepository.save(comment);
  }

  async remove(id: string, currentUser: { id: string; role: UserRole }): Promise<void> {
    const comment = await this.findByIdOrFail(id);
    if (currentUser.role !== UserRole.ADMIN && comment.userId !== currentUser.id) {
      throw new ForbiddenException('You can only delete your own comments');
    }
    await this.commentsRepository.remove(comment);
  }

  private async findByIdOrFail(id: string): Promise<Comment> {
    const comment = await this.commentsRepository.findOneBy({ id });
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }
    return comment;
  }
}
