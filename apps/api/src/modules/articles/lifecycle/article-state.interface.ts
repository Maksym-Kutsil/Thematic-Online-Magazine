import { ArticleStatus } from '../entities/article-status.enum.js';
import type { ArticleLifecycle } from './article-lifecycle.js';

/**
 * State (GoF): each concrete state knows which transitions are valid from
 * it and which article status it represents; invalid transitions throw
 * instead of silently doing nothing.
 */
export interface ArticleState {
  readonly status: ArticleStatus;
  submitForReview(context: ArticleLifecycle): void;
  publish(context: ArticleLifecycle): void;
  archive(context: ArticleLifecycle): void;
  revertToDraft(context: ArticleLifecycle): void;
}
