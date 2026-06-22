import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, Not, Repository } from 'typeorm';
import { subDays } from 'date-fns';
import { Account } from '../account/entities/account.entity';
import { StatusEnum } from '../status/entities/status.entity';

@Injectable()
export class AccountMarkCompletedCron {
  private readonly logger = new Logger(AccountMarkCompletedCron.name);

  constructor(
    @InjectRepository(Account)
    private readonly accountRepo: Repository<Account>,
  ) {}

  // Run once daily at 1 AM (you can change schedule)
  @Cron(CronExpression.EVERY_DAY_AT_1AM)
  async handleAccountMarkCompleted() {
    this.logger.log('Running Account Mark Completed...');
    try {
      const fourteenDaysAgo: Date = subDays(new Date(), 30);

      return await this.accountRepo.update(
        {
          status: Not(StatusEnum.Complete),
          updatedAt: LessThan(fourteenDaysAgo),
        },
        {
          status: StatusEnum.Complete,
          updateReason: 'Status Mark completed due to last 14 days no update',
        },
      );
    } catch (e) {
      this.logger.error('AccountMarkCompletedCron', e);
    }

    // this.logger.log(
    // `✅ Completed processing ${overduePromises.length} overdue promises.`,
    // );
  }
}
