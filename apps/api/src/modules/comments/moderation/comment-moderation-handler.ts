import { CommentStatus } from '../entities/comment-status.enum.js';
import type { ModerationContext, ModerationResult } from './moderation-context.interface.js';

/**
 * Handler (GoF Chain of Responsibility): each concrete handler either settles
 * the request or passes it to the next link. If nobody rejects/flags it, the
 * comment falls through to auto-approval.
 */
export abstract class CommentModerationHandler {
  private nextHandler: CommentModerationHandler | null = null;

  setNext(handler: CommentModerationHandler): CommentModerationHandler {
    this.nextHandler = handler;
    return handler;
  }

  handle(context: ModerationContext): ModerationResult {
    const result = this.check(context);
    if (result) {
      return result;
    }
    if (this.nextHandler) {
      return this.nextHandler.handle(context);
    }
    return { status: CommentStatus.APPROVED };
  }

  protected abstract check(context: ModerationContext): ModerationResult | null;
}
