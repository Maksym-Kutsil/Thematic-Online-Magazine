import { getSocialShareAdapters } from './social-share-registry.js';
import type { SharePayload } from './social-share-adapter.interface.js';

const payload: SharePayload = {
  title: 'Test Article',
  url: 'https://magazine.test/articles/test-article',
  summary: 'A short summary',
};

describe('Adapter (Facebook/X/Telegram share adapters)', () => {
  it('exposes the same share() call across all three incompatible vendor SDKs', () => {
    const results = getSocialShareAdapters().map((adapter) => adapter.share(payload));

    expect(results).toHaveLength(3);
    for (const result of results) {
      expect(result.shareUrl).toContain(encodeURIComponent(payload.url));
    }
  });

  it('builds a correctly-hosted URL per network', () => {
    const expectedHosts: Record<string, string> = {
      facebook: 'facebook.com',
      x: 'twitter.com',
      telegram: 't.me',
    };

    for (const adapter of getSocialShareAdapters()) {
      const { shareUrl } = adapter.share(payload);
      expect(new URL(shareUrl).host).toContain(expectedHosts[adapter.network]);
    }
  });
});
