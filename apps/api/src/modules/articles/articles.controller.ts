import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import { Auth } from '../auth/decorators/auth.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import { UserRole } from '../users/entities/user-role.enum.js';
import { ArticlesService } from './articles.service.js';
import { CreateArticleDto } from './dto/create-article.dto.js';
import { TransitionArticleStatusDto } from './dto/transition-article-status.dto.js';
import { UpdateArticleDto } from './dto/update-article.dto.js';

@ApiTags('articles')
@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Get()
  @ApiQuery({ name: 'category', required: false })
  list(@Query('category') category?: string) {
    return this.articlesService.listPublished(category);
  }

  @Get('admin/all')
  @Auth(UserRole.AUTHOR, UserRole.ADMIN)
  listForAdmin(@CurrentUser() user: JwtPayload) {
    return this.articlesService.listForAdmin({ id: user.sub, role: user.role });
  }

  @Get(':slug')
  @UseGuards(OptionalJwtAuthGuard)
  read(@Param('slug') slug: string, @CurrentUser() user: JwtPayload | undefined) {
    return this.articlesService.read(slug, user?.sub);
  }

  @Get(':slug/share')
  getShareLinks(@Param('slug') slug: string, @Query('url') url: string) {
    return this.articlesService.getShareLinks(slug, url);
  }

  @Get(':slug/recommendations')
  getRecommendations(@Param('slug') slug: string) {
    return this.articlesService.getRecommendations(slug);
  }

  @Post()
  @Auth(UserRole.AUTHOR, UserRole.ADMIN)
  create(@Body() dto: CreateArticleDto, @CurrentUser() user: JwtPayload) {
    return this.articlesService.create(user.sub, dto);
  }

  @Patch(':id')
  @Auth(UserRole.AUTHOR, UserRole.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateArticleDto, @CurrentUser() user: JwtPayload) {
    return this.articlesService.update(id, dto, { id: user.sub, role: user.role });
  }

  @Patch(':id/status')
  @Auth(UserRole.AUTHOR, UserRole.ADMIN)
  transitionStatus(
    @Param('id') id: string,
    @Body() dto: TransitionArticleStatusDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.articlesService.transitionStatus(id, dto.action, { id: user.sub, role: user.role });
  }

  @Delete(':id')
  @Auth(UserRole.AUTHOR, UserRole.ADMIN)
  remove(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.articlesService.remove(id, { id: user.sub, role: user.role });
  }
}
