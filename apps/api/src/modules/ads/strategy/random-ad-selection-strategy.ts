import type { AdCampaign } from '../entities/ad-campaign.entity.js';
import type { AdSelectionStrategy } from './ad-selection-strategy.interface.js';

/** Picks a uniformly random active campaign, ignoring placement. */
export class RandomAdSelectionStrategy implements AdSelectionStrategy {
  readonly name = 'random';

  selectCampaign(campaigns: AdCampaign[]): AdCampaign | null {
    const active = campaigns.filter((campaign) => campaign.isActive);
    if (active.length === 0) {
      return null;
    }
    const index = Math.floor(Math.random() * active.length);
    return active[index];
  }
}
