import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdImpression } from '../ads/entities/ad-impression.entity.js';
import { AdImpressionType } from '../ads/entities/ad-impression-type.enum.js';
import { Article } from '../articles/entities/article.entity.js';
import { ArticleStatus } from '../articles/entities/article-status.enum.js';
import { Comment } from '../comments/entities/comment.entity.js';
import { CommentStatus } from '../comments/entities/comment-status.enum.js';
import { Payment } from '../subscriptions/entities/payment.entity.js';
import { PaymentStatus } from '../subscriptions/entities/payment-status.enum.js';
import { Subscription } from '../subscriptions/entities/subscription.entity.js';
import { SubscriptionPlan } from '../subscriptions/entities/subscription-plan.enum.js';
import { SubscriptionStatus } from '../subscriptions/entities/subscription-status.enum.js';
import { User } from '../users/entities/user.entity.js';
import { UserRole } from '../users/entities/user-role.enum.js';

export interface AdminReport {
  users: { total: number; byRole: Record<string, number> };
  articles: { total: number; byStatus: Record<string, number> };
  comments: { total: number; byStatus: Record<string, number> };
  subscriptions: { activePremium: number; totalRevenue: number };
  adImpressions: { views: number; clicks: number };
}

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User) private readonly usersRepository: Repository<User>,
    @InjectRepository(Article) private readonly articlesRepository: Repository<Article>,
    @InjectRepository(Comment) private readonly commentsRepository: Repository<Comment>,
    @InjectRepository(Subscription) private readonly subscriptionsRepository: Repository<Subscription>,
    @InjectRepository(Payment) private readonly paymentsRepository: Repository<Payment>,
    @InjectRepository(AdImpression) private readonly adImpressionsRepository: Repository<AdImpression>,
  ) {}

  async getReports(): Promise<AdminReport> {
    const [usersByRole, articlesByStatus, commentsByStatus, activePremium, revenue, impressionsByType] =
      await Promise.all([
        this.countGroupedBy(this.usersRepository, 'role', Object.values(UserRole)),
        this.countGroupedBy(this.articlesRepository, 'status', Object.values(ArticleStatus)),
        this.countGroupedBy(this.commentsRepository, 'status', Object.values(CommentStatus)),
        this.subscriptionsRepository.count({
          where: { plan: SubscriptionPlan.PREMIUM, status: SubscriptionStatus.ACTIVE },
        }),
        this.paymentsRepository
          .createQueryBuilder('payment')
          .select('COALESCE(SUM(payment.amount), 0)', 'total')
          .where('payment.status = :status', { status: PaymentStatus.SUCCEEDED })
          .getRawOne<{ total: string }>(),
        this.countGroupedBy(this.adImpressionsRepository, 'type', Object.values(AdImpressionType)),
      ]);

    const usersTotal = Object.values(usersByRole).reduce((sum, count) => sum + count, 0);
    const articlesTotal = Object.values(articlesByStatus).reduce((sum, count) => sum + count, 0);
    const commentsTotal = Object.values(commentsByStatus).reduce((sum, count) => sum + count, 0);

    return {
      users: { total: usersTotal, byRole: usersByRole },
      articles: { total: articlesTotal, byStatus: articlesByStatus },
      comments: { total: commentsTotal, byStatus: commentsByStatus },
      subscriptions: { activePremium, totalRevenue: Number(revenue?.total ?? 0) },
      adImpressions: {
        views: impressionsByType[AdImpressionType.VIEW] ?? 0,
        clicks: impressionsByType[AdImpressionType.CLICK] ?? 0,
      },
    };
  }

  private async countGroupedBy<T extends object>(
    repository: Repository<T>,
    column: string,
    possibleValues: string[],
  ): Promise<Record<string, number>> {
    const rows = await repository
      .createQueryBuilder('entity')
      .select(`entity.${column}`, 'value')
      .addSelect('COUNT(*)', 'count')
      .groupBy(`entity.${column}`)
      .getRawMany<{ value: string; count: string }>();

    const counts = Object.fromEntries(possibleValues.map((value) => [value, 0]));
    for (const row of rows) {
      counts[row.value] = Number(row.count);
    }
    return counts;
  }
}
