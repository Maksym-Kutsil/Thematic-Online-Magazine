import { ArticleViewDecorator } from './article-view-decorator.js';
import type { AdCreative, ArticleView, ArticleViewPayload } from './article-view.interface.js';

export class AdInjectingDecorator extends ArticleViewDecorator {
  constructor(
    wrapped: ArticleView,
    private readonly ad: AdCreative,
  ) {
    super(wrapped);
  }

  override render(): ArticleViewPayload {
    const payload = super.render();
    return { ...payload, ads: [...(payload.ads ?? []), this.ad] };
  }
}
