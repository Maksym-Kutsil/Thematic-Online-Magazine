import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Auth } from '../auth/decorators/auth.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import { UserRole } from '../users/entities/user-role.enum.js';
import { SubmitPollVoteDto } from './dto/submit-poll-vote.dto.js';
import { SubmitQuizAnswersDto } from './dto/submit-quiz-answers.dto.js';
import { InteractiveService } from './interactive.service.js';

@ApiTags('interactive')
@Controller()
export class InteractiveController {
  constructor(private readonly interactiveService: InteractiveService) {}

  @Get('polls/:id')
  getPoll(@Param('id') id: string) {
    return this.interactiveService.getPoll(id);
  }

  @Post('polls/:id/vote')
  @Auth(UserRole.READER, UserRole.AUTHOR, UserRole.ADMIN)
  vote(@Param('id') id: string, @Body() dto: SubmitPollVoteDto, @CurrentUser() user: JwtPayload) {
    return this.interactiveService.vote(id, user.sub, dto);
  }

  @Get('polls/:id/results')
  getPollResults(@Param('id') id: string) {
    return this.interactiveService.getPollResults(id);
  }

  @Get('quizzes/:id')
  getQuiz(@Param('id') id: string) {
    return this.interactiveService.getQuiz(id);
  }

  @Post('quizzes/:id/attempts')
  @Auth(UserRole.READER, UserRole.AUTHOR, UserRole.ADMIN)
  submitQuizAnswers(
    @Param('id') id: string,
    @Body() dto: SubmitQuizAnswersDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.interactiveService.submitQuizAnswers(id, user.sub, dto);
  }
}
