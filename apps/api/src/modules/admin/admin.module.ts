import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdImpression } from '../ads/entities/ad-impression.entity.js';
import { Article } from '../articles/entities/article.entity.js';
import { AuthModule } from '../auth/auth.module.js';
import { Comment } from '../comments/entities/comment.entity.js';
import { Payment } from '../subscriptions/entities/payment.entity.js';
import { Subscription } from '../subscriptions/entities/subscription.entity.js';
import { User } from '../users/entities/user.entity.js';
import { AdminController } from './admin.controller.js';
import { AdminService } from './admin.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Article, Comment, Subscription, Payment, AdImpression]),
    AuthModule,
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
