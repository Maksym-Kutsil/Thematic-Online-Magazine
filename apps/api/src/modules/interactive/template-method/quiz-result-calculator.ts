import { InteractiveResultCalculator } from './interactive-result-calculator.js';

export interface QuizAnswerResponse {
  points: number;
}

export interface QuizResultTierInput {
  minScore: number;
  maxScore: number;
  resultLabel: string;
  resultDescription: string | null;
}

export interface QuizResult {
  totalScore: number;
  averageScore: number;
  tier: { label: string; description: string | null } | null;
}

export class QuizResultCalculator extends InteractiveResultCalculator<QuizAnswerResponse, number, QuizResult> {
  constructor(private readonly tiers: QuizResultTierInput[]) {
    super();
  }

  protected tally(responses: QuizAnswerResponse[]): number {
    return responses.reduce((sum, response) => sum + response.points, 0);
  }

  protected determineResult(totalScore: number, totalResponses: number): QuizResult {
    const tier = this.tiers.find((t) => totalScore >= t.minScore && totalScore <= t.maxScore) ?? null;
    return {
      totalScore,
      averageScore: totalResponses === 0 ? 0 : totalScore / totalResponses,
      tier: tier ? { label: tier.resultLabel, description: tier.resultDescription } : null,
    };
  }
}
