import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { Partner } from '../partners/entities/partner.entity.js';
import { AdsController } from './ads.controller.js';
import { AdsService } from './ads.service.js';
import { AdCampaign } from './entities/ad-campaign.entity.js';
import { AdImpression } from './entities/ad-impression.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([AdCampaign, AdImpression, Partner]), AuthModule, NotificationsModule],
  controllers: [AdsController],
  providers: [AdsService],
  exports: [AdsService],
})
export class AdsModule {}
