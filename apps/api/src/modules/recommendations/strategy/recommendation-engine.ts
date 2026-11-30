import type { Article } from '../../articles/entities/article.entity.js';
import type { RecommendationContext, RecommendationStrategy } from './recommendation-strategy.interface.js';

/** Context (GoF Strategy): holds the current algorithm and can swap it at runtime. */
export class RecommendationEngine {
  constructor(private strategy: RecommendationStrategy) {}

  setStrategy(strategy: RecommendationStrategy): void {
    this.strategy = strategy;
  }

  recommend(candidates: Article[], context: RecommendationContext): Article[] {
    return this.strategy.recommend(candidates, context);
  }
}
