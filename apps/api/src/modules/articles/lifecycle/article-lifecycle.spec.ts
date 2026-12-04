import { ArticleStatus } from '../entities/article-status.enum.js';
import { ArticleLifecycle } from './article-lifecycle.js';
import { InvalidArticleTransitionError } from './invalid-article-transition.error.js';

describe('ArticleLifecycle (State)', () => {
  it('walks the full valid lifecycle: draft -> review -> published -> archived -> draft', () => {
    const lifecycle = ArticleLifecycle.fromStatus(ArticleStatus.DRAFT);

    lifecycle.submitForReview();
    expect(lifecycle.status).toBe(ArticleStatus.REVIEW);

    lifecycle.publish();
    expect(lifecycle.status).toBe(ArticleStatus.PUBLISHED);

    lifecycle.archive();
    expect(lifecycle.status).toBe(ArticleStatus.ARCHIVED);

    lifecycle.revertToDraft();
    expect(lifecycle.status).toBe(ArticleStatus.DRAFT);
  });

  it.each([
    [ArticleStatus.DRAFT, 'publish'],
    [ArticleStatus.REVIEW, 'submitForReview'],
    [ArticleStatus.PUBLISHED, 'revertToDraft'],
    [ArticleStatus.ARCHIVED, 'archive'],
  ] as const)('rejects %s.%s() with InvalidArticleTransitionError', (status, action) => {
    const lifecycle = ArticleLifecycle.fromStatus(status);
    expect(() => lifecycle[action]()).toThrow(InvalidArticleTransitionError);
  });
});
