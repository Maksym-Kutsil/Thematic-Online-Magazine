export type NotificationEvent =
  | { type: 'issue-published'; issueTitle: string; issueSlug: string }
  | { type: 'exclusive-content'; articleTitle: string; articleSlug: string }
  | { type: 'partner-promotion'; partnerName: string; campaignTitle: string }
  | { type: 'subscription-activated'; userEmail: string; plan: string };
