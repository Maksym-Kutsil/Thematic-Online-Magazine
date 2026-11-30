import type { Article } from '../../articles/entities/article.entity.js';

export interface RecommendationContext {
  currentArticle: Article | null;
  limit: number;
}

/** Strategy (GoF): interchangeable algorithms for picking "read next" articles. */
export interface RecommendationStrategy {
  readonly name: string;
  recommend(candidates: Article[], context: RecommendationContext): Article[];
}
