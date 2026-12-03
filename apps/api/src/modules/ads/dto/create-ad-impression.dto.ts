import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { AdImpressionType } from '../entities/ad-impression-type.enum.js';

export class CreateAdImpressionDto {
  @ApiProperty()
  @IsUUID()
  campaignId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  articleId?: string;

  @ApiProperty({ enum: AdImpressionType })
  @IsEnum(AdImpressionType)
  type: AdImpressionType;
}
