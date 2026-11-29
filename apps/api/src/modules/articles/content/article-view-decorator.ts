import type { ArticleView, ArticleViewPayload } from './article-view.interface.js';

/**
 * Decorator (GoF) base: wraps another ArticleView and, by default, just
 * delegates render(). Concrete decorators override render() to call
 * super.render() and enrich the result, so wraps can stack arbitrarily.
 */
export abstract class ArticleViewDecorator implements ArticleView {
  constructor(protected readonly wrapped: ArticleView) {}

  render(): ArticleViewPayload {
    return this.wrapped.render();
  }
}
