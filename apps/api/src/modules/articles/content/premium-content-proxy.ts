import type { AccessPolicy } from '../../subscriptions/access-policy/access-policy.interface.js';
import type { ArticlePreview, ArticleView, ArticleViewPayload } from './article-view.interface.js';

/**
 * Proxy (GoF): stands in for the real ArticleView and controls access to it.
 * The real subject's render() is only ever called once the AccessPolicy
 * grants access; otherwise a teaser is returned, built from lightweight
 * preview metadata instead of the (unneeded) real content.
 */
export class PremiumContentProxy implements ArticleView {
  constructor(
    private readonly realView: ArticleView,
    private readonly preview: ArticlePreview,
    private readonly accessPolicy: AccessPolicy,
  ) {}

  render(): ArticleViewPayload {
    if (this.accessPolicy.canAccess(this.preview)) {
      return this.realView.render();
    }

    return {
      id: this.preview.id,
      kind: this.preview.kind,
      title: this.preview.title,
      excerpt: this.preview.excerpt,
      accessLevel: this.preview.accessLevel,
      locked: true,
    };
  }
}
