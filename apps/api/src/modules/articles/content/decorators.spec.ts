import { AdInjectingDecorator } from './ad-injecting-decorator.js';
import type { ArticleView, ArticleViewPayload } from './article-view.interface.js';
import { SponsorLabelDecorator } from './sponsor-label-decorator.js';

const basePayload: ArticleViewPayload = {
  id: 'a1',
  kind: 'article',
  title: 'Test',
  excerpt: null,
  accessLevel: 'free',
  body: 'body',
};

function baseView(): ArticleView {
  return { render: () => ({ ...basePayload }) };
}

describe('Decorator (AdInjectingDecorator / SponsorLabelDecorator)', () => {
  it('appends an ad without mutating the wrapped view', () => {
    const ad = { campaignId: 'c1', creativeUrl: 'u1', targetUrl: 't1' };
    const decorated = new AdInjectingDecorator(baseView(), ad);

    const result = decorated.render();

    expect(result.ads).toEqual([ad]);
    expect(result.body).toBe('body');
  });

  it('stacks multiple decorators, accumulating ads and adding a sponsor label', () => {
    const ad1 = { campaignId: 'c1', creativeUrl: 'u1', targetUrl: 't1' };
    const ad2 = { campaignId: 'c2', creativeUrl: 'u2', targetUrl: 't2' };

    const decorated = new SponsorLabelDecorator(
      new AdInjectingDecorator(new AdInjectingDecorator(baseView(), ad1), ad2),
      'Trailblazer Gear',
    );

    const result = decorated.render();

    expect(result.ads).toEqual([ad1, ad2]);
    expect(result.sponsorLabel).toBe('Sponsored by Trailblazer Gear');
  });
});
