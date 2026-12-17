import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdCampaign } from '../ads/entities/ad-campaign.entity.js';
import { AuthModule } from '../auth/auth.module.js';
import { Category } from '../categories/entities/category.entity.js';
import { Poll } from '../interactive/entities/poll.entity.js';
import { Quiz } from '../interactive/entities/quiz.entity.js';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { Subscription } from '../subscriptions/entities/subscription.entity.js';
import { ArticlesController } from './articles.controller.js';
import { ArticlesService } from './articles.service.js';
import { Article } from './entities/article.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Article, Category, Poll, Quiz, Subscription, AdCampaign]),
    AuthModule,
    NotificationsModule,
  ],
  controllers: [ArticlesController],
  providers: [ArticlesService],
  exports: [ArticlesService],
})
export class ArticlesModule {}
