import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Auth } from '../auth/decorators/auth.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import { UserRole } from '../users/entities/user-role.enum.js';
import { AdsService } from './ads.service.js';
import { CreateAdImpressionDto } from './dto/create-ad-impression.dto.js';

@ApiTags('ads')
@Controller()
export class AdsController {
  constructor(private readonly adsService: AdsService) {}

  @Get('ads/campaigns')
  @Auth(UserRole.ADMIN)
  listCampaigns() {
    return this.adsService.listCampaigns();
  }

  @Get('partners')
  listPartners() {
    return this.adsService.listPartners();
  }

  @Post('ads/impressions')
  @UseGuards(OptionalJwtAuthGuard)
  recordImpression(@Body() dto: CreateAdImpressionDto, @CurrentUser() user: JwtPayload | undefined) {
    return this.adsService.recordImpression(user?.sub, dto);
  }
}
