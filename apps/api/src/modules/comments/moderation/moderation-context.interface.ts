import { CommentStatus } from '../entities/comment-status.enum.js';

export interface ModerationContext {
  commentBody: string;
}

export interface ModerationResult {
  status: CommentStatus;
  reason?: string;
}
