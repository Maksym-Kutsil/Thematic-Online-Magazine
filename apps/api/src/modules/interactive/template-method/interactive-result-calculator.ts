/**
 * Template Method (GoF): fixes the algorithm skeleton (validate -> tally ->
 * determine result) for scoring an interactive item; subclasses only
 * override the two steps that differ between polls and quizzes.
 */
export abstract class InteractiveResultCalculator<TResponse, TTally, TResult> {
  calculateResult(responses: TResponse[]): TResult {
    this.validateResponses(responses);
    const tally = this.tally(responses);
    return this.determineResult(tally, responses.length);
  }

  protected validateResponses(responses: TResponse[]): void {
    if (responses.length === 0) {
      throw new Error('Cannot calculate a result with zero responses');
    }
  }

  protected abstract tally(responses: TResponse[]): TTally;
  protected abstract determineResult(tally: TTally, totalResponses: number): TResult;
}
