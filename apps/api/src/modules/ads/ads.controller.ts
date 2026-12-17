import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Auth } from '../auth/decorators/auth.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import { UserRole } from '../users/entities/user-role.enum.js';
import { AdsService } from './ads.service.js';
import { CreateAdCampaignDto } from './dto/create-ad-campaign.dto.js';
import { CreateAdImpressionDto } from './dto/create-ad-impression.dto.js';
import { CreatePartnerDto } from './dto/create-partner.dto.js';
import { UpdateAdCampaignDto } from './dto/update-ad-campaign.dto.js';
import { UpdatePartnerDto } from './dto/update-partner.dto.js';

@ApiTags('ads')
@Controller()
export class AdsController {
  constructor(private readonly adsService: AdsService) {}

  @Get('ads/campaigns')
  @Auth(UserRole.ADMIN)
  listCampaigns() {
    return this.adsService.listCampaigns();
  }

  @Post('ads/campaigns')
  @Auth(UserRole.ADMIN)
  createCampaign(@Body() dto: CreateAdCampaignDto) {
    return this.adsService.createCampaign(dto);
  }

  @Patch('ads/campaigns/:id')
  @Auth(UserRole.ADMIN)
  updateCampaign(@Param('id') id: string, @Body() dto: UpdateAdCampaignDto) {
    return this.adsService.updateCampaign(id, dto);
  }

  @Delete('ads/campaigns/:id')
  @Auth(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  removeCampaign(@Param('id') id: string) {
    return this.adsService.removeCampaign(id);
  }

  @Get('partners')
  listPartners() {
    return this.adsService.listPartners();
  }

  @Post('partners')
  @Auth(UserRole.ADMIN)
  createPartner(@Body() dto: CreatePartnerDto) {
    return this.adsService.createPartner(dto);
  }

  @Patch('partners/:id')
  @Auth(UserRole.ADMIN)
  updatePartner(@Param('id') id: string, @Body() dto: UpdatePartnerDto) {
    return this.adsService.updatePartner(id, dto);
  }

  @Delete('partners/:id')
  @Auth(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  removePartner(@Param('id') id: string) {
    return this.adsService.removePartner(id);
  }

  @Post('ads/impressions')
  @UseGuards(OptionalJwtAuthGuard)
  recordImpression(@Body() dto: CreateAdImpressionDto, @CurrentUser() user: JwtPayload | undefined) {
    return this.adsService.recordImpression(user?.sub, dto);
  }
}
