import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { PollOption } from './entities/poll-option.entity.js';
import { PollVote } from './entities/poll-vote.entity.js';
import { Poll } from './entities/poll.entity.js';
import { QuizAnswerOption } from './entities/quiz-answer-option.entity.js';
import { QuizAttempt } from './entities/quiz-attempt.entity.js';
import { QuizQuestion } from './entities/quiz-question.entity.js';
import { QuizResultTier } from './entities/quiz-result-tier.entity.js';
import { Quiz } from './entities/quiz.entity.js';
import { InteractiveController } from './interactive.controller.js';
import { InteractiveService } from './interactive.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Poll,
      PollOption,
      PollVote,
      Quiz,
      QuizQuestion,
      QuizAnswerOption,
      QuizResultTier,
      QuizAttempt,
    ]),
    AuthModule,
  ],
  controllers: [InteractiveController],
  providers: [InteractiveService],
  exports: [InteractiveService],
})
export class InteractiveModule {}
