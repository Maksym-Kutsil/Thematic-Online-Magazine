import { ArticleStatus } from '../entities/article-status.enum.js';
import type { ArticleLifecycle } from './article-lifecycle.js';
import type { ArticleState } from './article-state.interface.js';
import { ArchivedState } from './archived-state.js';
import { InvalidArticleTransitionError } from './invalid-article-transition.error.js';

export class PublishedState implements ArticleState {
  readonly status = ArticleStatus.PUBLISHED;

  submitForReview(): void {
    throw new InvalidArticleTransitionError(this.status, 'submitForReview');
  }

  publish(): void {
    throw new InvalidArticleTransitionError(this.status, 'publish');
  }

  archive(context: ArticleLifecycle): void {
    context.transitionTo(new ArchivedState());
  }

  revertToDraft(): void {
    throw new InvalidArticleTransitionError(this.status, 'revertToDraft');
  }
}
