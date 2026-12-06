import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import { Auth } from '../auth/decorators/auth.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import { UserRole } from '../users/entities/user-role.enum.js';
import { CommentsService } from './comments.service.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { ModerateCommentDto } from './dto/moderate-comment.dto.js';
import { CommentStatus } from './entities/comment-status.enum.js';

@ApiTags('comments')
@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get()
  @ApiQuery({ name: 'articleId', required: true })
  listForArticle(@Query('articleId') articleId: string) {
    return this.commentsService.listForArticle(articleId);
  }

  @Get('moderation')
  @Auth(UserRole.ADMIN)
  @ApiQuery({ name: 'status', required: false, enum: CommentStatus })
  listModerationQueue(@Query('status') status?: CommentStatus) {
    return this.commentsService.listModerationQueue(status);
  }

  @Post()
  @Auth(UserRole.READER, UserRole.AUTHOR, UserRole.ADMIN)
  create(@Body() dto: CreateCommentDto, @CurrentUser() user: JwtPayload) {
    return this.commentsService.create(user.sub, dto);
  }

  @Patch(':id/status')
  @Auth(UserRole.ADMIN)
  moderate(@Param('id') id: string, @Body() dto: ModerateCommentDto) {
    return this.commentsService.moderate(id, dto.status);
  }

  @Delete(':id')
  @Auth(UserRole.READER, UserRole.AUTHOR, UserRole.ADMIN)
  remove(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.commentsService.remove(id, { id: user.sub, role: user.role });
  }
}
