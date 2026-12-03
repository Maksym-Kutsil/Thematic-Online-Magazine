import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsUUID, MinLength } from 'class-validator';
import { ArticleAccessLevel } from '../entities/article-access-level.enum.js';

export class CreateArticleDto {
  @ApiProperty()
  @IsString()
  @MinLength(3)
  title: string;

  @ApiProperty()
  @IsString()
  @MinLength(3)
  slug: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  excerpt?: string;

  @ApiProperty()
  @IsString()
  body: string;

  @ApiProperty({ enum: ArticleAccessLevel, default: ArticleAccessLevel.FREE })
  @IsEnum(ArticleAccessLevel)
  accessLevel: ArticleAccessLevel;

  @ApiProperty()
  @IsUUID()
  categoryId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  issueId?: string;
}
