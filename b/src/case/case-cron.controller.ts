import { Controller, Post } from '@nestjs/common';
import { CaseService } from './case.service';

@Controller('cases')
export class CaseCronController {
  constructor(private readonly caseService: CaseService) {}

  @Post('run-scheduler')
  async runSchedulerManually() {
    // call the cron method directly
    await this.caseService.createCasesForEligibleAccounts();
    return { message: 'Case scheduler triggered' };
  }
}
