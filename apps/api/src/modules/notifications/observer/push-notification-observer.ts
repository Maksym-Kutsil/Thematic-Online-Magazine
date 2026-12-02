import { describeEvent } from './describe-event.js';
import type { NotificationEvent } from './notification-event.js';
import type { NotificationObserver } from './notification-observer.interface.js';

export interface PushNotification {
  title: string;
  body: string;
}

const PUSH_WORTHY: ReadonlySet<NotificationEvent['type']> = new Set(['issue-published', 'exclusive-content']);

/** Simulated push channel; only reacts to "worth interrupting the reader" events. */
export class PushNotificationObserver implements NotificationObserver {
  readonly sentPushes: PushNotification[] = [];

  notify(event: NotificationEvent): void {
    if (!PUSH_WORTHY.has(event.type)) {
      return;
    }
    this.sentPushes.push({ title: 'Thematic Online Magazine', body: describeEvent(event) });
  }
}
