import type { Article } from '../../articles/entities/article.entity.js';
import type { RecommendationContext, RecommendationStrategy } from './recommendation-strategy.interface.js';

/** Recommends other articles from the same rubric, most-viewed first. */
export class SameCategoryRecommendationStrategy implements RecommendationStrategy {
  readonly name = 'same-category';

  recommend(candidates: Article[], context: RecommendationContext): Article[] {
    const { currentArticle, limit } = context;
    return candidates
      .filter((article) => article.id !== currentArticle?.id)
      .filter((article) => !currentArticle || article.categoryId === currentArticle.categoryId)
      .sort((a, b) => b.viewsCount - a.viewsCount)
      .slice(0, limit);
  }
}
