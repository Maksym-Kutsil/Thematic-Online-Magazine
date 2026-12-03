import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Partner } from '../partners/entities/partner.entity.js';
import { AdsController } from './ads.controller.js';
import { AdsService } from './ads.service.js';
import { AdCampaign } from './entities/ad-campaign.entity.js';
import { AdImpression } from './entities/ad-impression.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([AdCampaign, AdImpression, Partner]), AuthModule],
  controllers: [AdsController],
  providers: [AdsService],
  exports: [AdsService],
})
export class AdsModule {}
