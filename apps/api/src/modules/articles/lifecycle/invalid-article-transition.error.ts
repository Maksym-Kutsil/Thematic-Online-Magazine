export class InvalidArticleTransitionError extends Error {
  constructor(fromStatus: string, action: string) {
    super(`Cannot perform "${action}" while the article is in "${fromStatus}" state`);
    this.name = 'InvalidArticleTransitionError';
  }
}
