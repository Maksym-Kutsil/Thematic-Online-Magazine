import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EmailNotificationObserver } from '../notifications/observer/email-notification-observer.js';
import { InAppNotificationObserver } from '../notifications/observer/in-app-notification-observer.js';
import { NotificationCenter } from '../notifications/observer/notification-center.js';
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
  /** Observer (GoF): notifies every channel when a checkout activates a subscription. */
  private readonly notificationCenter = new NotificationCenter();
  private readonly inAppObserver = new InAppNotificationObserver();
  private readonly emailObserver = new EmailNotificationObserver('notifications@magazine.test');

  constructor(
    @InjectRepository(Subscription) private readonly subscriptionsRepository: Repository<Subscription>,
    @InjectRepository(Payment) private readonly paymentsRepository: Repository<Payment>,
    @InjectRepository(User) private readonly usersRepository: Repository<User>,
  ) {
    this.notificationCenter.subscribe(this.inAppObserver);
    this.notificationCenter.subscribe(this.emailObserver);
  }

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
    this.notificationCenter.publish({
      type: 'subscription-activated',
      userEmail: user?.email ?? 'unknown',
      plan: dto.plan,
    });

    return { subscription, payment };
  }

  /** Exposes what the Observer channels actually received, for verification/demo purposes. */
  getNotificationFeed() {
    return this.inAppObserver.feed;
  }
}
