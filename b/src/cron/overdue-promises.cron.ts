import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PromisePayment } from '../promise-payment/entities/promise-payment.entity';
import { Payment } from '../payment/entities/payment.entity';
import { Note } from '../note/entities/note.entity';
import { User } from '../user/entities/user.entity';
import { NoteType, Priority } from '../note/dto/create-note.dto';
import { AccountService } from '../account/account.service';
import { StatusEnum } from '../status/entities/status.entity';

@Injectable()
export class OverduePromisesCron {
  private readonly logger = new Logger(OverduePromisesCron.name);

  constructor(
    @InjectRepository(PromisePayment)
    private readonly promiseRepo: Repository<PromisePayment>,
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(Note)
    private readonly noteRepo: Repository<Note>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly accountService: AccountService,
  ) {}

  // Run once daily at 1 AM (you can change schedule)
  @Cron(CronExpression.EVERY_DAY_AT_1AM)
  async handleOverduePromises() {
    this.logger.log('Running Overdue Promise Check...');
    console.log('Running Overdue Promise Check...');
    const overduePromises = await this.promiseRepo
      .createQueryBuilder('promise')
      .leftJoinAndSelect('promise.agent', 'agent')
      .leftJoinAndSelect('promise.account', 'account')
      .where('promise.status = :status', { status: 'pending' })
      .andWhere('promise.promiseDate < CURDATE()')
      .andWhere('promise.isProcessed = false')
      .getMany();

    if (!overduePromises.length) {
      this.logger.log('No overdue promises found.');
      return;
    }

    for (const promise of overduePromises) {
      try {
        const collectorName = promise.agent?.name ?? 'Unknown Collector';

        const payment = this.paymentRepo.create({
          account: promise.account,
          debtorName: promise.account.fullName,
          contractNumber: promise.account.contractNumber,
          paymentDate: new Date(),
          amount: promise.amount,
          paymentMethod: 'Bank Transfer',
          collectorName: collectorName,
          status: 'Failed',
          transactionId: `AUTO-${Date.now()}`,
          originalDebtAmount: promise.amount,
          remainingDebtAmount: promise.amount,
          debtorPhone: promise.phoneNumber,
          debtorEmail: promise.account.email,
          promisePaymentId: promise.id,
        });
        await this.paymentRepo.save(payment);

        const remarkMsg = `Auto update: Payment failed and added for tracking. Collector: ${collectorName}.`;
        promise.remark = remarkMsg;
        await this.promiseRepo.save(promise);

        const note = this.noteRepo.create({
          title: 'Payment Failed - Auto Update',
          content:
            'Auto Update notes, payment failed and added for tracking. Collector: ' +
            collectorName,
          type: NoteType.PAYMENT,
          priority: Priority.MEDIUM,
          account: promise.account,
          user: promise.agent,
        } as Note);
        await this.noteRepo.save(note);

        promise.isProcessed = true;
        await this.promiseRepo.save(promise);
        await this.accountService.update(promise.accountId, {
          status: StatusEnum.New,
          isCampaign: false,
        });
        this.logger.log(`Processed overdue promise ID: ${promise.id}`);
      } catch (err) {
        this.logger.error(
          `Error processing promise ID: ${promise.id}`,
          err.stack,
        );
      }
    }

    this.logger.log(
      `✅ Completed processing ${overduePromises.length} overdue promises.`,
    );
  }
}
