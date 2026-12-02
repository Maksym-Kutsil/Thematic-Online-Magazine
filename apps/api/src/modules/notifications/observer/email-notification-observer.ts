import { describeEvent } from './describe-event.js';
import type { NotificationEvent } from './notification-event.js';
import type { NotificationObserver } from './notification-observer.interface.js';

export interface SentEmail {
  to: string;
  subject: string;
  body: string;
}

/** Simulated email channel; a real implementation would call an email provider. */
export class EmailNotificationObserver implements NotificationObserver {
  readonly sentEmails: SentEmail[] = [];

  constructor(private readonly recipientEmail: string) {}

  notify(event: NotificationEvent): void {
    this.sentEmails.push({
      to: this.recipientEmail,
      subject: describeEvent(event),
      body: `Hello! Here's an update from Thematic Online Magazine:\n\n${describeEvent(event)}`,
    });
  }
}
