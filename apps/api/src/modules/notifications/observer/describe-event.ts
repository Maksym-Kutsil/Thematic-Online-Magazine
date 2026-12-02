import type { NotificationEvent } from './notification-event.js';

/** Plain-language summary of an event; each observer formats its own presentation around this. */
export function describeEvent(event: NotificationEvent): string {
  switch (event.type) {
    case 'issue-published':
      return `New issue published: "${event.issueTitle}"`;
    case 'exclusive-content':
      return `New exclusive article: "${event.articleTitle}"`;
    case 'partner-promotion':
      return `${event.partnerName}: ${event.campaignTitle}`;
    case 'subscription-activated':
      return `Your ${event.plan} subscription is now active`;
  }
}
