import { ArticleStatus } from '../entities/article-status.enum.js';
import type { ArticleLifecycle } from './article-lifecycle.js';
import type { ArticleState } from './article-state.interface.js';
import { ArchivedState } from './archived-state.js';
import { DraftState } from './draft-state.js';
import { InvalidArticleTransitionError } from './invalid-article-transition.error.js';
import { PublishedState } from './published-state.js';

export class ReviewState implements ArticleState {
  readonly status = ArticleStatus.REVIEW;

  submitForReview(): void {
    throw new InvalidArticleTransitionError(this.status, 'submitForReview');
  }

  publish(context: ArticleLifecycle): void {
    context.transitionTo(new PublishedState());
  }

  archive(context: ArticleLifecycle): void {
    context.transitionTo(new ArchivedState());
  }

  revertToDraft(context: ArticleLifecycle): void {
    context.transitionTo(new DraftState());
  }
}
