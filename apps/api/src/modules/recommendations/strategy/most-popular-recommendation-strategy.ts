import type { Article } from '../../articles/entities/article.entity.js';
import type { RecommendationContext, RecommendationStrategy } from './recommendation-strategy.interface.js';

/** Recommends the site's most-viewed articles overall, regardless of rubric. */
export class MostPopularRecommendationStrategy implements RecommendationStrategy {
  readonly name = 'most-popular';

  recommend(candidates: Article[], context: RecommendationContext): Article[] {
    return candidates
      .filter((article) => article.id !== context.currentArticle?.id)
      .sort((a, b) => b.viewsCount - a.viewsCount)
      .slice(0, context.limit);
  }
}
