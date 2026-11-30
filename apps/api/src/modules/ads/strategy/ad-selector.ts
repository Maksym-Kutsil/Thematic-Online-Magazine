import type { AdCampaign } from '../entities/ad-campaign.entity.js';
import type { AdSelectionContext, AdSelectionStrategy } from './ad-selection-strategy.interface.js';

/** Context (GoF Strategy): holds the current ad-selection algorithm. */
export class AdSelector {
  constructor(private strategy: AdSelectionStrategy) {}

  setStrategy(strategy: AdSelectionStrategy): void {
    this.strategy = strategy;
  }

  select(campaigns: AdCampaign[], context: AdSelectionContext): AdCampaign | null {
    return this.strategy.selectCampaign(campaigns, context);
  }
}
