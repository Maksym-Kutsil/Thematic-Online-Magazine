import type { AdCampaignPlacement } from '../entities/ad-campaign-placement.enum.js';
import type { AdCampaign } from '../entities/ad-campaign.entity.js';

export interface AdSelectionContext {
  placement: AdCampaignPlacement;
}

/** Strategy (GoF): interchangeable algorithms for picking which campaign to show. */
export interface AdSelectionStrategy {
  readonly name: string;
  selectCampaign(campaigns: AdCampaign[], context: AdSelectionContext): AdCampaign | null;
}
