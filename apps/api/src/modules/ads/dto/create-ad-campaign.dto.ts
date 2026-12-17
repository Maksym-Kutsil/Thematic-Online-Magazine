import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsDateString, IsEnum, IsOptional, IsString, IsUUID, MinLength } from 'class-validator';
import { AdCampaignPlacement } from '../entities/ad-campaign-placement.enum.js';

export class CreateAdCampaignDto {
  @ApiProperty()
  @IsUUID()
  partnerId: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  title: string;

  @ApiProperty()
  @IsString()
  creativeUrl: string;

  @ApiProperty()
  @IsString()
  targetUrl: string;

  @ApiProperty({ enum: AdCampaignPlacement })
  @IsEnum(AdCampaignPlacement)
  placement: AdCampaignPlacement;

  @ApiProperty()
  @IsDateString()
  startDate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
