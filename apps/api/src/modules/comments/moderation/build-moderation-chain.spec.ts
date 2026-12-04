import { CommentStatus } from '../entities/comment-status.enum.js';
import { buildModerationChain } from './build-moderation-chain.js';

describe('Comment moderation chain (Chain of Responsibility)', () => {
  it.each([
    ['clean comment', 'Great article, thanks!', CommentStatus.APPROVED],
    ['spam keyword', 'Buy now and get free money!', CommentStatus.SPAM],
    ['profanity', 'You are such an idiot.', CommentStatus.REJECTED],
    ['link', 'Check this out: https://example.com', CommentStatus.PENDING],
  ])('%s -> %s', (_label, body, expectedStatus) => {
    const result = buildModerationChain().handle({ commentBody: body });
    expect(result.status).toBe(expectedStatus);
  });

  it('gives priority to the first handler in the chain when multiple rules match', () => {
    const result = buildModerationChain().handle({
      commentBody: 'Buy now, you idiot, visit https://spam.example.com',
    });

    expect(result.status).toBe(CommentStatus.SPAM);
  });
});
