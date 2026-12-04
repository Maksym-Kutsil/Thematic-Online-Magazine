import { EmailNotificationObserver } from './email-notification-observer.js';
import { InAppNotificationObserver } from './in-app-notification-observer.js';
import { NotificationCenter } from './notification-center.js';
import { PushNotificationObserver } from './push-notification-observer.js';

describe('NotificationCenter (Observer)', () => {
  it('notifies every subscribed observer, and push filters to high-priority events only', () => {
    const center = new NotificationCenter();
    const email = new EmailNotificationObserver('reader@magazine.test');
    const inApp = new InAppNotificationObserver();
    const push = new PushNotificationObserver();

    center.subscribe(email);
    center.subscribe(inApp);
    center.subscribe(push);

    center.publish({ type: 'issue-published', issueTitle: 'Dec Issue', issueSlug: 'dec-issue' });
    center.publish({ type: 'partner-promotion', partnerName: 'Trailblazer', campaignTitle: 'Sale' });

    expect(email.sentEmails).toHaveLength(2);
    expect(inApp.feed).toHaveLength(2);
    expect(push.sentPushes).toHaveLength(1);
    expect(push.sentPushes[0].body).toContain('Dec Issue');
  });

  it('stops notifying a channel after unsubscribe, without affecting the others', () => {
    const center = new NotificationCenter();
    const email = new EmailNotificationObserver('reader@magazine.test');
    const inApp = new InAppNotificationObserver();
    center.subscribe(email);
    center.subscribe(inApp);

    center.unsubscribe(email);
    center.publish({ type: 'subscription-activated', userEmail: 'reader@magazine.test', plan: 'premium' });

    expect(email.sentEmails).toHaveLength(0);
    expect(inApp.feed).toHaveLength(1);
  });
});
