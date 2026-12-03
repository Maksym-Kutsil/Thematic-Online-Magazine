import { InteractiveResultCalculator } from './interactive-result-calculator.js';

export interface PollVoteResponse {
  optionId: string;
}

export interface PollOptionTally {
  optionId: string;
  label: string;
  votes: number;
  percentage: number;
}

export interface PollResult {
  totalVotes: number;
  options: PollOptionTally[];
  winningOptionId: string | null;
}

export class PollResultCalculator extends InteractiveResultCalculator<
  PollVoteResponse,
  Map<string, number>,
  PollResult
> {
  constructor(private readonly options: { id: string; label: string }[]) {
    super();
  }

  protected tally(responses: PollVoteResponse[]): Map<string, number> {
    const counts = new Map<string, number>();
    for (const option of this.options) {
      counts.set(option.id, 0);
    }
    for (const response of responses) {
      counts.set(response.optionId, (counts.get(response.optionId) ?? 0) + 1);
    }
    return counts;
  }

  protected determineResult(tally: Map<string, number>, totalResponses: number): PollResult {
    const options: PollOptionTally[] = this.options.map((option) => {
      const votes = tally.get(option.id) ?? 0;
      return {
        optionId: option.id,
        label: option.label,
        votes,
        percentage: totalResponses === 0 ? 0 : Math.round((votes / totalResponses) * 100),
      };
    });

    let winningOptionId: string | null = null;
    let maxVotes = -1;
    for (const option of options) {
      if (option.votes > maxVotes) {
        maxVotes = option.votes;
        winningOptionId = option.optionId;
      }
    }

    return { totalVotes: totalResponses, options, winningOptionId };
  }
}
