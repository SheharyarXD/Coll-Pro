import { Controller, Get } from '@nestjs/common';
import { OverduePromisesCron } from '../cron/overdue-promises.cron';
import { AccountMarkCompletedCron } from '../cron/account-mark-completed.cron';

@Controller('cron-test')
export class CronTestController {
  constructor(
    private readonly overdueCron: OverduePromisesCron,
    private readonly AccountCron: AccountMarkCompletedCron,
  ) {}

  @Get('run')
  async runCronManually() {
    await this.overdueCron.handleOverduePromises();
    return { message: 'Cron executed manually ✅' };
  }

  @Get('account')
  async handleAccountMarkCompleted() {
    const account = await this.AccountCron.handleAccountMarkCompleted();
    return { message: 'Cron executed manually ✅', account };
  }
}
