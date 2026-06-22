import {
  Controller,
  Get,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuditLogService } from './audit-log.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('audit-logs')
export class AuditLogController {
  constructor(
    private readonly auditLogService: AuditLogService,
  ) {}

@Get()
async findAll(
  @Query('page', new ParseIntPipe({ optional: true })) page?: number,
  @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  @Query('action') action?: string,
  @Query('entity') entity?: string,
  @Query('userId', new ParseIntPipe({ optional: true })) userId?: number,
  @Query('fromDate') fromDate?: string,
  @Query('toDate') toDate?: string,
) {
  return this.auditLogService.findAll({
    page,
    limit,
    action,
    entity,
    userId,
    fromDate,
    toDate,
  });
}

}
