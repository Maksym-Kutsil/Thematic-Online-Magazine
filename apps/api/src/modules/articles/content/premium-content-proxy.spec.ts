import { FreeAccessPolicy } from '../../subscriptions/access-policy/free-access-policy.js';
import { PremiumAccessPolicy } from '../../subscriptions/access-policy/premium-access-policy.js';
import type { ArticleView, ArticleViewPayload } from './article-view.interface.js';
import { PremiumContentProxy } from './premium-content-proxy.js';

function makeSpyView(payload: ArticleViewPayload) {
  let callCount = 0;
  const view: ArticleView = {
    render() {
      callCount += 1;
      return payload;
    },
  };
  return { view, getCallCount: () => callCount };
}

describe('PremiumContentProxy', () => {
  const preview = {
    id: 'article-1',
    kind: 'article' as const,
    title: 'Exclusive piece',
    excerpt: 'Preview text',
    accessLevel: 'premium' as const,
  };
  const fullPayload: ArticleViewPayload = { ...preview, body: 'Full exclusive body' };

  it('returns a locked teaser and never calls the real view when access is denied', () => {
    const { view, getCallCount } = makeSpyView(fullPayload);
    const proxy = new PremiumContentProxy(view, preview, new FreeAccessPolicy());

    const result = proxy.render();

    expect(result.locked).toBe(true);
    expect(result.body).toBeUndefined();
    expect(getCallCount()).toBe(0);
  });

  it('delegates to the real view and returns full content when access is granted', () => {
    const { view, getCallCount } = makeSpyView(fullPayload);
    const proxy = new PremiumContentProxy(view, preview, new PremiumAccessPolicy());

    const result = proxy.render();

    expect(result.locked).toBeUndefined();
    expect(result.body).toBe('Full exclusive body');
    expect(getCallCount()).toBe(1);
  });
});
