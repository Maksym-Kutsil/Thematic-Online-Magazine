import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Partner } from '../partners/entities/partner.entity.js';
import { CreateAdImpressionDto } from './dto/create-ad-impression.dto.js';
import { AdCampaign } from './entities/ad-campaign.entity.js';
import { AdImpression } from './entities/ad-impression.entity.js';

@Injectable()
export class AdsService {
  constructor(
    @InjectRepository(AdCampaign) private readonly campaignsRepository: Repository<AdCampaign>,
    @InjectRepository(AdImpression) private readonly impressionsRepository: Repository<AdImpression>,
    @InjectRepository(Partner) private readonly partnersRepository: Repository<Partner>,
  ) {}

  listCampaigns(): Promise<AdCampaign[]> {
    return this.campaignsRepository.find({ relations: { partner: true }, order: { createdAt: 'DESC' } });
  }

  listPartners(): Promise<Partner[]> {
    return this.partnersRepository.find({ order: { name: 'ASC' } });
  }

  async recordImpression(userId: string | undefined, dto: CreateAdImpressionDto): Promise<AdImpression> {
    const campaignExists = await this.campaignsRepository.existsBy({ id: dto.campaignId });
    if (!campaignExists) {
      throw new NotFoundException('Ad campaign not found');
    }

    const impression = this.impressionsRepository.create({
      campaignId: dto.campaignId,
      articleId: dto.articleId ?? null,
      userId: userId ?? null,
      type: dto.type,
    });
    return this.impressionsRepository.save(impression);
  }
}
