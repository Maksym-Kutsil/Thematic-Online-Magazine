import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Auth } from '../auth/decorators/auth.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import { UserRole } from '../users/entities/user-role.enum.js';
import { CollectionsService } from './collections.service.js';
import { AddCollectionItemDto } from './dto/add-collection-item.dto.js';
import { CreateCollectionDto } from './dto/create-collection.dto.js';

const ANY_ROLE = [UserRole.READER, UserRole.AUTHOR, UserRole.ADMIN] as const;

@ApiTags('collections')
@Controller('collections')
export class CollectionsController {
  constructor(private readonly collectionsService: CollectionsService) {}

  @Get()
  @Auth(...ANY_ROLE)
  listMine(@CurrentUser() user: JwtPayload) {
    return this.collectionsService.listForUser(user.sub);
  }

  @Get(':id')
  getDetail(@Param('id') id: string) {
    return this.collectionsService.getDetail(id);
  }

  @Post()
  @Auth(...ANY_ROLE)
  create(@Body() dto: CreateCollectionDto, @CurrentUser() user: JwtPayload) {
    return this.collectionsService.create(user.sub, dto);
  }

  @Post(':id/items')
  @Auth(...ANY_ROLE)
  addItem(@Param('id') id: string, @Body() dto: AddCollectionItemDto, @CurrentUser() user: JwtPayload) {
    return this.collectionsService.addItem(id, user.sub, dto);
  }

  @Delete(':id/items/:articleId')
  @Auth(...ANY_ROLE)
  @HttpCode(HttpStatus.NO_CONTENT)
  removeItem(
    @Param('id') id: string,
    @Param('articleId') articleId: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.collectionsService.removeItem(id, articleId, user.sub);
  }

  @Delete(':id')
  @Auth(...ANY_ROLE)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.collectionsService.remove(id, user.sub);
  }
}
