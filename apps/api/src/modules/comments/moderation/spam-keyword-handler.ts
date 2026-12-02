import { CommentStatus } from '../entities/comment-status.enum.js';
import { CommentModerationHandler } from './comment-moderation-handler.js';
import type { ModerationContext, ModerationResult } from './moderation-context.interface.js';

const SPAM_KEYWORDS = ['buy now', 'click here', 'free money', 'viagra', 'crypto giveaway'];

export class SpamKeywordHandler extends CommentModerationHandler {
  protected check(context: ModerationContext): ModerationResult | null {
    const lowerBody = context.commentBody.toLowerCase();
    const matched = SPAM_KEYWORDS.find((keyword) => lowerBody.includes(keyword));
    if (!matched) {
      return null;
    }
    return { status: CommentStatus.SPAM, reason: `Matched spam keyword: "${matched}"` };
  }
}
