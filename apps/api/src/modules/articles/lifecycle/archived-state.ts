import { ArticleStatus } from '../entities/article-status.enum.js';
import type { ArticleLifecycle } from './article-lifecycle.js';
import type { ArticleState } from './article-state.interface.js';
import { DraftState } from './draft-state.js';
import { InvalidArticleTransitionError } from './invalid-article-transition.error.js';

export class ArchivedState implements ArticleState {
  readonly status = ArticleStatus.ARCHIVED;

  submitForReview(): void {
    throw new InvalidArticleTransitionError(this.status, 'submitForReview');
  }

  publish(): void {
    throw new InvalidArticleTransitionError(this.status, 'publish');
  }

  archive(): void {
    throw new InvalidArticleTransitionError(this.status, 'archive');
  }

  revertToDraft(context: ArticleLifecycle): void {
    context.transitionTo(new DraftState());
  }
}
