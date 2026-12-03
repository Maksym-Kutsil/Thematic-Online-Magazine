import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { SubmitPollVoteDto } from './dto/submit-poll-vote.dto.js';
import { SubmitQuizAnswersDto } from './dto/submit-quiz-answers.dto.js';
import { PollOption } from './entities/poll-option.entity.js';
import { PollVote } from './entities/poll-vote.entity.js';
import { Poll } from './entities/poll.entity.js';
import { QuizAnswerOption } from './entities/quiz-answer-option.entity.js';
import { QuizAttempt } from './entities/quiz-attempt.entity.js';
import { QuizResultTier } from './entities/quiz-result-tier.entity.js';
import { Quiz } from './entities/quiz.entity.js';
import { PollResultCalculator } from './template-method/poll-result-calculator.js';
import { QuizResultCalculator } from './template-method/quiz-result-calculator.js';

@Injectable()
export class InteractiveService {
  constructor(
    @InjectRepository(Poll) private readonly pollsRepository: Repository<Poll>,
    @InjectRepository(PollOption) private readonly pollOptionsRepository: Repository<PollOption>,
    @InjectRepository(PollVote) private readonly pollVotesRepository: Repository<PollVote>,
    @InjectRepository(Quiz) private readonly quizzesRepository: Repository<Quiz>,
    @InjectRepository(QuizAnswerOption)
    private readonly quizAnswerOptionsRepository: Repository<QuizAnswerOption>,
    @InjectRepository(QuizResultTier)
    private readonly quizResultTiersRepository: Repository<QuizResultTier>,
    @InjectRepository(QuizAttempt) private readonly quizAttemptsRepository: Repository<QuizAttempt>,
  ) {}

  async getPoll(id: string): Promise<Poll> {
    const poll = await this.pollsRepository.findOne({ where: { id }, relations: { options: true } });
    if (!poll) {
      throw new NotFoundException('Poll not found');
    }
    return poll;
  }

  async vote(pollId: string, userId: string, dto: SubmitPollVoteDto): Promise<PollVote> {
    const poll = await this.getPoll(pollId);
    const validOption = poll.options.some((option) => option.id === dto.optionId);
    if (!validOption) {
      throw new NotFoundException('Poll option not found for this poll');
    }

    const alreadyVoted = await this.pollVotesRepository.existsBy({ pollId, userId });
    if (alreadyVoted) {
      throw new ConflictException('You have already voted in this poll');
    }

    const vote = this.pollVotesRepository.create({ pollId, userId, optionId: dto.optionId });
    return this.pollVotesRepository.save(vote);
  }

  /** Template Method (GoF): PollResultCalculator fixes validate -> tally -> determineResult. */
  async getPollResults(pollId: string) {
    const poll = await this.getPoll(pollId);
    const votes = await this.pollVotesRepository.find({ where: { pollId } });
    const calculator = new PollResultCalculator(poll.options.map((option) => ({ id: option.id, label: option.label })));
    return calculator.calculateResult(votes.map((vote) => ({ optionId: vote.optionId })));
  }

  async getQuiz(id: string): Promise<Quiz> {
    const quiz = await this.quizzesRepository.findOne({
      where: { id },
      relations: { questions: { options: true }, resultTiers: true },
    });
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }
    return quiz;
  }

  /** Template Method (GoF): QuizResultCalculator fixes validate -> tally -> determineResult. */
  async submitQuizAnswers(quizId: string, userId: string, dto: SubmitQuizAnswersDto) {
    const quiz = await this.getQuiz(quizId);

    const optionIds = dto.answers.map((answer) => answer.optionId);
    const selectedOptions = await this.quizAnswerOptionsRepository.findBy({ id: In(optionIds) });
    if (selectedOptions.length !== optionIds.length) {
      throw new NotFoundException('One or more selected answer options do not exist');
    }

    const calculator = new QuizResultCalculator(
      quiz.resultTiers.map((tier) => ({
        minScore: tier.minScore,
        maxScore: tier.maxScore,
        resultLabel: tier.resultLabel,
        resultDescription: tier.resultDescription,
      })),
    );
    const result = calculator.calculateResult(selectedOptions.map((option) => ({ points: option.points })));

    const matchedTier = result.tier
      ? await this.quizResultTiersRepository.findOneBy({ quizId, resultLabel: result.tier.label })
      : null;

    await this.quizAttemptsRepository.save(
      this.quizAttemptsRepository.create({
        quizId,
        userId,
        totalScore: result.totalScore,
        resultTierId: matchedTier?.id ?? null,
      }),
    );

    return result;
  }
}
