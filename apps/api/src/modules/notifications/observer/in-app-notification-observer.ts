import { describeEvent } from './describe-event.js';
import type { NotificationEvent } from './notification-event.js';
import type { NotificationObserver } from './notification-observer.interface.js';

export interface InAppNotification {
  message: string;
  read: boolean;
  createdAt: Date;
}

/**
 * Simulated notification-bell feed; a real implementation would persist
 * these per user instead of keeping them in memory.
 */
export class InAppNotificationObserver implements NotificationObserver {
  readonly feed: InAppNotification[] = [];

  notify(event: NotificationEvent): void {
    this.feed.push({ message: describeEvent(event), read: false, createdAt: new Date() });
  }
}
