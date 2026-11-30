import type { AdCampaign } from '../entities/ad-campaign.entity.js';
import type { AdSelectionContext, AdSelectionStrategy } from './ad-selection-strategy.interface.js';

/** Picks the first active campaign whose placement matches the requested slot. */
export class PlacementMatchAdSelectionStrategy implements AdSelectionStrategy {
  readonly name = 'placement-match';

  selectCampaign(campaigns: AdCampaign[], context: AdSelectionContext): AdCampaign | null {
    const match = campaigns.find((campaign) => campaign.isActive && campaign.placement === context.placement);
    return match ?? null;
  }
}
