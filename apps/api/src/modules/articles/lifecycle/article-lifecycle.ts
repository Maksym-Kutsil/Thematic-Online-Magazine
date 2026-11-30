import { ArticleStatus } from '../entities/article-status.enum.js';
import { ArchivedState } from './archived-state.js';
import type { ArticleState } from './article-state.interface.js';
import { DraftState } from './draft-state.js';
import { PublishedState } from './published-state.js';
import { ReviewState } from './review-state.js';

/** Context (GoF State): holds the current state object and delegates to it. */
export class ArticleLifecycle {
  private currentState: ArticleState;

  private constructor(initialState: ArticleState) {
    this.currentState = initialState;
  }

  static fromStatus(status: ArticleStatus): ArticleLifecycle {
    switch (status) {
      case ArticleStatus.DRAFT:
        return new ArticleLifecycle(new DraftState());
      case ArticleStatus.REVIEW:
        return new ArticleLifecycle(new ReviewState());
      case ArticleStatus.PUBLISHED:
        return new ArticleLifecycle(new PublishedState());
      case ArticleStatus.ARCHIVED:
        return new ArticleLifecycle(new ArchivedState());
    }
  }

  get status(): ArticleStatus {
    return this.currentState.status;
  }

  /** Called by state objects to move the context to its next state. */
  transitionTo(state: ArticleState): void {
    this.currentState = state;
  }

  submitForReview(): void {
    this.currentState.submitForReview(this);
  }

  publish(): void {
    this.currentState.publish(this);
  }

  archive(): void {
    this.currentState.archive(this);
  }

  revertToDraft(): void {
    this.currentState.revertToDraft(this);
  }
}
