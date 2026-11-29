import { ArticleViewDecorator } from './article-view-decorator.js';
import type { ArticleView, ArticleViewPayload } from './article-view.interface.js';

export class SponsorLabelDecorator extends ArticleViewDecorator {
  constructor(
    wrapped: ArticleView,
    private readonly sponsorName: string,
  ) {
    super(wrapped);
  }

  override render(): ArticleViewPayload {
    const payload = super.render();
    return { ...payload, sponsorLabel: `Sponsored by ${this.sponsorName}` };
  }
}
