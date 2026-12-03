import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';

export type ArticleTransitionAction = 'submit-for-review' | 'publish' | 'archive' | 'revert-to-draft';

const ACTIONS: ArticleTransitionAction[] = ['submit-for-review', 'publish', 'archive', 'revert-to-draft'];

export class TransitionArticleStatusDto {
  @ApiProperty({ enum: ACTIONS })
  @IsIn(ACTIONS)
  action: ArticleTransitionAction;
}
