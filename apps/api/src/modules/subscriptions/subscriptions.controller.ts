import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Auth } from '../auth/decorators/auth.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import { UserRole } from '../users/entities/user-role.enum.js';
import { CheckoutDto } from './dto/checkout.dto.js';
import { SubscriptionsService } from './subscriptions.service.js';

const ANY_ROLE = [UserRole.READER, UserRole.AUTHOR, UserRole.ADMIN] as const;

@ApiTags('subscriptions')
@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get('me')
  @Auth(...ANY_ROLE)
  getMine(@CurrentUser() user: JwtPayload) {
    return this.subscriptionsService.getMine(user.sub);
  }

  @Post('checkout')
  @Auth(...ANY_ROLE)
  checkout(@Body() dto: CheckoutDto, @CurrentUser() user: JwtPayload) {
    return this.subscriptionsService.checkout(user.sub, dto);
  }

  @Get('notifications')
  @Auth(UserRole.ADMIN)
  getNotificationFeed() {
    return this.subscriptionsService.getNotificationFeed();
  }
}
