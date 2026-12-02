import { CommentStatus } from '../entities/comment-status.enum.js';
import { CommentModerationHandler } from './comment-moderation-handler.js';
import type { ModerationContext, ModerationResult } from './moderation-context.interface.js';

const URL_PATTERN = /https?:\/\/\S+|www\.\S+/i;

export class LinkHandler extends CommentModerationHandler {
  protected check(context: ModerationContext): ModerationResult | null {
    if (!URL_PATTERN.test(context.commentBody)) {
      return null;
    }
    return { status: CommentStatus.PENDING, reason: 'Contains a link; needs manual review' };
  }
}
