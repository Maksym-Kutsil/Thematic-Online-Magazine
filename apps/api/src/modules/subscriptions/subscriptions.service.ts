import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationsService } from '../notifications/notifications.service.js';
import { User } from '../users/entities/user.entity.js';
import { CheckoutDto } from './dto/checkout.dto.js';
import { PaymentStatus } from './entities/payment-status.enum.js';
import { Payment } from './entities/payment.entity.js';
import { SubscriptionPlan } from './entities/subscription-plan.enum.js';
import { SubscriptionStatus } from './entities/subscription-status.enum.js';
import { Subscription } from './entities/subscription.entity.js';

const PREMIUM_PRICE = '199.00';
const SUBSCRIPTION_DURATION_MS = 30 * 24 * 60 * 60 * 1000;

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectRepository(Subscription) private readonly subscriptionsRepository: Repository<Subscription>,
    @InjectRepository(Payment) private readonly paymentsRepository: Repository<Payment>,
    @InjectRepository(User) private readonly usersRepository: Repository<User>,
    private readonly notifications: NotificationsService,
  ) {}

  async getMine(userId: string): Promise<Subscription | null> {
    return this.subscriptionsRepository.findOne({
      where: { userId, status: SubscriptionStatus.ACTIVE },
      order: { createdAt: 'DESC' },
    });
  }

  /** Simulated checkout: no real payment gateway, just records a succeeded Payment. */
  async checkout(userId: string, dto: CheckoutDto): Promise<{ subscription: Subscription; payment: Payment }> {
    const startedAt = new Date();
    const expiresAt = dto.plan === SubscriptionPlan.PREMIUM ? new Date(Date.now() + SUBSCRIPTION_DURATION_MS) : null;

    const subscription = await this.subscriptionsRepository.save(
      this.subscriptionsRepository.create({
        userId,
        plan: dto.plan,
        status: SubscriptionStatus.ACTIVE,
        startedAt,
        expiresAt,
      }),
    );

    const payment = await this.paymentsRepository.save(
      this.paymentsRepository.create({
        userId,
        subscriptionId: subscription.id,
        amount: dto.plan === SubscriptionPlan.PREMIUM ? PREMIUM_PRICE : '0.00',
        currency: 'UAH',
        status: PaymentStatus.SUCCEEDED,
        provider: 'mock',
      }),
    );

    const user = await this.usersRepository.findOneBy({ id: userId });
    this.notifications.publish({
      type: 'subscription-activated',
      userEmail: user?.email ?? 'unknown',
      plan: dto.plan,
    });

    return { subscription, payment };
  }

  /** Exposes what the Observer's in-app channel actually received, for verification/demo purposes. */
  getNotificationFeed() {
    return this.notifications.getInAppFeed();
  }
}
