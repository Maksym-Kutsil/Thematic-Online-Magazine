import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { NotificationsService } from '../notifications/notifications.service.js';
import { Partner } from '../partners/entities/partner.entity.js';
import { CreateAdCampaignDto } from './dto/create-ad-campaign.dto.js';
import { CreateAdImpressionDto } from './dto/create-ad-impression.dto.js';
import { CreatePartnerDto } from './dto/create-partner.dto.js';
import { UpdateAdCampaignDto } from './dto/update-ad-campaign.dto.js';
import { UpdatePartnerDto } from './dto/update-partner.dto.js';
import { AdCampaign } from './entities/ad-campaign.entity.js';
import { AdImpression } from './entities/ad-impression.entity.js';

const POSTGRES_FOREIGN_KEY_VIOLATION = '23503';

@Injectable()
export class AdsService {
  constructor(
    @InjectRepository(AdCampaign) private readonly campaignsRepository: Repository<AdCampaign>,
    @InjectRepository(AdImpression) private readonly impressionsRepository: Repository<AdImpression>,
    @InjectRepository(Partner) private readonly partnersRepository: Repository<Partner>,
    private readonly notifications: NotificationsService,
  ) {}

  listCampaigns(): Promise<AdCampaign[]> {
    return this.campaignsRepository.find({ relations: { partner: true }, order: { createdAt: 'DESC' } });
  }

  listPartners(): Promise<Partner[]> {
    return this.partnersRepository.find({ order: { name: 'ASC' } });
  }

  async createPartner(dto: CreatePartnerDto): Promise<Partner> {
    const partner = this.partnersRepository.create({
      name: dto.name,
      logoUrl: dto.logoUrl ?? null,
      websiteUrl: dto.websiteUrl ?? null,
      description: dto.description ?? null,
    });
    return this.partnersRepository.save(partner);
  }

  async updatePartner(id: string, dto: UpdatePartnerDto): Promise<Partner> {
    const partner = await this.findPartnerOrFail(id);
    Object.assign(partner, {
      ...(dto.name !== undefined && { name: dto.name }),
      ...(dto.logoUrl !== undefined && { logoUrl: dto.logoUrl }),
      ...(dto.websiteUrl !== undefined && { websiteUrl: dto.websiteUrl }),
      ...(dto.description !== undefined && { description: dto.description }),
    });
    return this.partnersRepository.save(partner);
  }

  async removePartner(id: string): Promise<void> {
    const partner = await this.findPartnerOrFail(id);
    try {
      await this.partnersRepository.remove(partner);
    } catch (error) {
      if (error instanceof QueryFailedError && (error.driverError as { code?: string })?.code === POSTGRES_FOREIGN_KEY_VIOLATION) {
        throw new ConflictException('Cannot delete a partner that still has ad campaigns');
      }
      throw error;
    }
  }

  /** Observer (GoF): a freshly created campaign is announced to subscribers as a partner promotion. */
  async createCampaign(dto: CreateAdCampaignDto): Promise<AdCampaign> {
    const partner = await this.findPartnerOrFail(dto.partnerId);

    const campaign = this.campaignsRepository.create({
      partnerId: dto.partnerId,
      title: dto.title,
      creativeUrl: dto.creativeUrl,
      targetUrl: dto.targetUrl,
      placement: dto.placement,
      startDate: new Date(dto.startDate),
      endDate: dto.endDate ? new Date(dto.endDate) : null,
      isActive: dto.isActive ?? true,
    });
    const saved = await this.campaignsRepository.save(campaign);

    this.notifications.publish({
      type: 'partner-promotion',
      partnerName: partner.name,
      campaignTitle: saved.title,
    });

    return saved;
  }

  async updateCampaign(id: string, dto: UpdateAdCampaignDto): Promise<AdCampaign> {
    const campaign = await this.findCampaignOrFail(id);
    Object.assign(campaign, {
      ...(dto.title !== undefined && { title: dto.title }),
      ...(dto.creativeUrl !== undefined && { creativeUrl: dto.creativeUrl }),
      ...(dto.targetUrl !== undefined && { targetUrl: dto.targetUrl }),
      ...(dto.placement !== undefined && { placement: dto.placement }),
      ...(dto.startDate !== undefined && { startDate: new Date(dto.startDate) }),
      ...(dto.endDate !== undefined && { endDate: new Date(dto.endDate) }),
      ...(dto.isActive !== undefined && { isActive: dto.isActive }),
    });
    return this.campaignsRepository.save(campaign);
  }

  async removeCampaign(id: string): Promise<void> {
    const campaign = await this.findCampaignOrFail(id);
    await this.campaignsRepository.remove(campaign);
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

  private async findPartnerOrFail(id: string): Promise<Partner> {
    const partner = await this.partnersRepository.findOneBy({ id });
    if (!partner) {
      throw new NotFoundException('Partner not found');
    }
    return partner;
  }

  private async findCampaignOrFail(id: string): Promise<AdCampaign> {
    const campaign = await this.campaignsRepository.findOneBy({ id });
    if (!campaign) {
      throw new NotFoundException('Ad campaign not found');
    }
    return campaign;
  }
}
