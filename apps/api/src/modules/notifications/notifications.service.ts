import { Injectable } from '@nestjs/common';
import { EmailNotificationObserver } from './observer/email-notification-observer.js';
import type { InAppNotification } from './observer/in-app-notification-observer.js';
import { InAppNotificationObserver } from './observer/in-app-notification-observer.js';
import { NotificationCenter } from './observer/notification-center.js';
import type { NotificationEvent } from './observer/notification-event.js';
import { PushNotificationObserver } from './observer/push-notification-observer.js';

/**
 * Observer (GoF) + Singleton-by-DI: one NotificationCenter shared across every
 * module that needs to announce something (subscriptions, articles, issues,
 * ad campaigns), so the admin feed aggregates every event in one place.
 */
@Injectable()
export class NotificationsService {
  private readonly center = new NotificationCenter();
  private readonly inApp = new InAppNotificationObserver();
  private readonly email = new EmailNotificationObserver('notifications@magazine.test');
  private readonly push = new PushNotificationObserver();

  constructor() {
    this.center.subscribe(this.inApp);
    this.center.subscribe(this.email);
    this.center.subscribe(this.push);
  }

  publish(event: NotificationEvent): void {
    this.center.publish(event);
  }

  getInAppFeed(): InAppNotification[] {
    return this.inApp.feed;
  }
}
