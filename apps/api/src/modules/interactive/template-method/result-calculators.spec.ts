import { PollResultCalculator } from './poll-result-calculator.js';
import { QuizResultCalculator } from './quiz-result-calculator.js';

describe('PollResultCalculator (Template Method)', () => {
  const options = [
    { id: 'backpacking', label: 'Backpacking' },
    { id: 'resort', label: 'All-inclusive resort' },
    { id: 'roadtrip', label: 'Road trip' },
  ];

  it('tallies votes, computes percentages, and picks the winner', () => {
    const calculator = new PollResultCalculator(options);

    const result = calculator.calculateResult([
      { optionId: 'backpacking' },
      { optionId: 'backpacking' },
      { optionId: 'roadtrip' },
    ]);

    expect(result.totalVotes).toBe(3);
    expect(result.winningOptionId).toBe('backpacking');
    expect(result.options.find((o) => o.optionId === 'backpacking')?.percentage).toBe(67);
  });

  it('inherits the shared validation step: throws on zero responses', () => {
    const calculator = new PollResultCalculator(options);
    expect(() => calculator.calculateResult([])).toThrow('zero responses');
  });
});

describe('QuizResultCalculator (Template Method)', () => {
  const tiers = [
    { minScore: 0, maxScore: 5, resultLabel: 'Adventurer', resultDescription: null },
    { minScore: 6, maxScore: 10, resultLabel: 'Comfort Seeker', resultDescription: 'Likes comfort' },
  ];

  it('sums points and maps the total to the matching result tier', () => {
    const calculator = new QuizResultCalculator(tiers);

    const result = calculator.calculateResult([{ points: 2 }, { points: 6 }]);

    expect(result.totalScore).toBe(8);
    expect(result.tier?.label).toBe('Comfort Seeker');
  });

  it('inherits the same shared validation step as PollResultCalculator', () => {
    const calculator = new QuizResultCalculator(tiers);
    expect(() => calculator.calculateResult([])).toThrow('zero responses');
  });
});
