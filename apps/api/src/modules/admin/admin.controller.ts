import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Auth } from '../auth/decorators/auth.decorator.js';
import { UserRole } from '../users/entities/user-role.enum.js';
import { AdminService } from './admin.service.js';

@ApiTags('admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('reports')
  @Auth(UserRole.ADMIN)
  getReports() {
    return this.adminService.getReports();
  }
}
