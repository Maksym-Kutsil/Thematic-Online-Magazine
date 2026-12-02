import { CommentStatus } from '../entities/comment-status.enum.js';
import { CommentModerationHandler } from './comment-moderation-handler.js';
import type { ModerationContext, ModerationResult } from './moderation-context.interface.js';

const BANNED_WORDS = ['idiot', 'stupid-troll', 'scum'];

export class ProfanityHandler extends CommentModerationHandler {
  protected check(context: ModerationContext): ModerationResult | null {
    const lowerBody = context.commentBody.toLowerCase();
    const matched = BANNED_WORDS.find((word) => lowerBody.includes(word));
    if (!matched) {
      return null;
    }
    return { status: CommentStatus.REJECTED, reason: `Contains banned word: "${matched}"` };
  }
}
