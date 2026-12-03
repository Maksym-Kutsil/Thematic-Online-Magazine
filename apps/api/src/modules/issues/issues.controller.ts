import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Auth } from '../auth/decorators/auth.decorator.js';
import { UserRole } from '../users/entities/user-role.enum.js';
import { CreateMonthlyIssueDto } from './dto/create-monthly-issue.dto.js';
import { UpdateIssueDto } from './dto/update-issue.dto.js';
import { IssuesService } from './issues.service.js';

@ApiTags('issues')
@Controller('issues')
export class IssuesController {
  constructor(private readonly issuesService: IssuesService) {}

  @Get()
  list() {
    return this.issuesService.list();
  }

  @Get(':slug')
  getDetail(@Param('slug') slug: string) {
    return this.issuesService.getDetail(slug);
  }

  @Post('monthly')
  @Auth(UserRole.ADMIN)
  createMonthlyIssue(@Body() dto: CreateMonthlyIssueDto) {
    return this.issuesService.createMonthlyIssue(dto);
  }

  @Patch(':id')
  @Auth(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateIssueDto) {
    return this.issuesService.update(id, dto);
  }

  @Delete(':id')
  @Auth(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.issuesService.remove(id);
  }
}
