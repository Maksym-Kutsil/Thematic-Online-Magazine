import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AppConfig } from './common/config/app-config.js';
import { entities } from './database/entities.js';
import { AdminModule } from './modules/admin/admin.module.js';
import { AdsModule } from './modules/ads/ads.module.js';
import { ArticlesModule } from './modules/articles/articles.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { CategoriesModule } from './modules/categories/categories.module.js';
import { CollectionsModule } from './modules/collections/collections.module.js';
import { CommentsModule } from './modules/comments/comments.module.js';
import { InteractiveModule } from './modules/interactive/interactive.module.js';
import { IssuesModule } from './modules/issues/issues.module.js';
import { SubscriptionsModule } from './modules/subscriptions/subscriptions.module.js';
import { UsersModule } from './modules/users/users.module.js';

const config = AppConfig.getInstance();

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      ...config.postgres,
      entities,
      synchronize: false,
    }),
    UsersModule,
    AuthModule,
    CategoriesModule,
    IssuesModule,
    ArticlesModule,
    CommentsModule,
    InteractiveModule,
    CollectionsModule,
    SubscriptionsModule,
    AdsModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
