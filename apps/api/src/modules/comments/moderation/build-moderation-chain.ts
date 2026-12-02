import type { CommentModerationHandler } from './comment-moderation-handler.js';
import { LinkHandler } from './link-handler.js';
import { ProfanityHandler } from './profanity-handler.js';
import { SpamKeywordHandler } from './spam-keyword-handler.js';

/** Chain order: spam keywords -> profanity -> links -> (default) auto-approve. */
export function buildModerationChain(): CommentModerationHandler {
  const spam = new SpamKeywordHandler();
  const profanity = new ProfanityHandler();
  const link = new LinkHandler();

  spam.setNext(profanity).setNext(link);

  return spam;
}
