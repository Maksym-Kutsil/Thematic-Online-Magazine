import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class SubmitPollVoteDto {
  @ApiProperty()
  @IsUUID()
  optionId: string;
}
