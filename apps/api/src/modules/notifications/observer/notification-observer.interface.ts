import type { NotificationEvent } from './notification-event.js';

/** Observer (GoF): a channel that reacts to published notification events. */
export interface NotificationObserver {
  notify(event: NotificationEvent): void;
}
