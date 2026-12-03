import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class AddCollectionItemDto {
  @ApiProperty()
  @IsUUID()
  articleId: string;
}
