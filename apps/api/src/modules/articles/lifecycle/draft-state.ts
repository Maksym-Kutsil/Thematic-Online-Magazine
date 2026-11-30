import { ArticleStatus } from '../entities/article-status.enum.js';
import type { ArticleLifecycle } from './article-lifecycle.js';
import type { ArticleState } from './article-state.interface.js';
import { ArchivedState } from './archived-state.js';
import { InvalidArticleTransitionError } from './invalid-article-transition.error.js';
import { ReviewState } from './review-state.js';

export class DraftState implements ArticleState {
  readonly status = ArticleStatus.DRAFT;

  submitForReview(context: ArticleLifecycle): void {
    context.transitionTo(new ReviewState());
  }

  publish(): void {
    throw new InvalidArticleTransitionError(this.status, 'publish');
  }

  archive(context: ArticleLifecycle): void {
    context.transitionTo(new ArchivedState());
  }

  revertToDraft(): void {
    // already a draft; nothing to do
  }
}
