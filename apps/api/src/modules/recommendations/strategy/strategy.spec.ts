import { makeAdCampaign, makeArticle } from '../../../test/fixtures.js';
import { AdCampaignPlacement } from '../../ads/entities/ad-campaign-placement.enum.js';
import { AdSelector } from '../../ads/strategy/ad-selector.js';
import { PlacementMatchAdSelectionStrategy } from '../../ads/strategy/placement-match-ad-selection-strategy.js';
import { RandomAdSelectionStrategy } from '../../ads/strategy/random-ad-selection-strategy.js';
import { AccessPolicyFactory } from '../../subscriptions/access-policy/access-policy-factory.js';
import { SubscriptionPlan } from '../../subscriptions/entities/subscription-plan.enum.js';
import { MostPopularRecommendationStrategy } from './most-popular-recommendation-strategy.js';
import { RecommendationEngine } from './recommendation-engine.js';
import { SameCategoryRecommendationStrategy } from './same-category-recommendation-strategy.js';

describe('RecommendationEngine (Strategy)', () => {
  it('produces different results after swapping the strategy on the same engine', () => {
    const current = makeArticle({ id: 'current', categoryId: 'travel' });
    const sameCategory = makeArticle({ id: 'same-cat', categoryId: 'travel', viewsCount: 10 });
    const otherCategory = makeArticle({ id: 'other-cat', categoryId: 'tech', viewsCount: 100 });
    const candidates = [current, sameCategory, otherCategory];

    const engine = new RecommendationEngine(new SameCategoryRecommendationStrategy());
    const byCategory = engine.recommend(candidates, { currentArticle: current, limit: 5 });
    expect(byCategory.map((a) => a.id)).toEqual(['same-cat']);

    engine.setStrategy(new MostPopularRecommendationStrategy());
    const byPopularity = engine.recommend(candidates, { currentArticle: current, limit: 5 });
    expect(byPopularity.map((a) => a.id)).toEqual(['other-cat', 'same-cat']);
  });
});

describe('AdSelector (Strategy)', () => {
  it('placement-match finds the campaign for the requested slot and null otherwise', () => {
    const campaign = makeAdCampaign({ placement: AdCampaignPlacement.ARTICLE_INLINE, isActive: true });
    const selector = new AdSelector(new PlacementMatchAdSelectionStrategy());

    expect(selector.select([campaign], { placement: AdCampaignPlacement.ARTICLE_INLINE })).toBe(campaign);
    expect(selector.select([campaign], { placement: AdCampaignPlacement.SPONSOR_LABEL })).toBeNull();
  });

  it('random strategy only ever returns an active campaign', () => {
    const active = makeAdCampaign({ id: 'active', isActive: true });
    const inactive = makeAdCampaign({ id: 'inactive', isActive: false });
    const selector = new AdSelector(new RandomAdSelectionStrategy());

    const picked = selector.select([active, inactive], { placement: AdCampaignPlacement.ARTICLE_INLINE });

    expect(picked?.id).toBe('active');
  });
});

describe('AccessPolicyFactory (Strategy, from the Factory Method step)', () => {
  it('free policy only allows free articles; premium policy allows everything', () => {
    const freeArticle = makeArticle({ accessLevel: 'free' as never });
    const premiumArticle = makeArticle({ accessLevel: 'premium' as never });

    const freePolicy = AccessPolicyFactory.createFor(SubscriptionPlan.FREE);
    const premiumPolicy = AccessPolicyFactory.createFor(SubscriptionPlan.PREMIUM);

    expect(freePolicy.canAccess(freeArticle)).toBe(true);
    expect(freePolicy.canAccess(premiumArticle)).toBe(false);
    expect(premiumPolicy.canAccess(freeArticle)).toBe(true);
    expect(premiumPolicy.canAccess(premiumArticle)).toBe(true);
  });
});
