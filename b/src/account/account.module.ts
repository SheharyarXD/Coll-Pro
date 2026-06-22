import { forwardRef, Module } from '@nestjs/common';
import { AccountService } from './account.service';
import { AccountController } from './account.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Account } from './entities/account.entity';
import { ClientModule } from '../client/client.module';
import { BatchModule } from '../batch/batch.module';
import { ContactNumberModule } from '../contact-number/contact-number.module';
import { PaymentModule } from '../payment/payment.module';
import { NoteModule } from '../note/note.module';
import { FileModule } from '../file/file.module';
import { PromisePaymentModule } from 'src/promise-payment/promise-payment.module';
import { Payment } from 'src/payment/entities/payment.entity';
import { PromisePayment } from 'src/promise-payment/entities/promise-payment.entity';
import { SmsLog } from 'src/sayqal-sms/entities/sms-log.entity';
import { AccountStatusLog } from './entities/account-status-log.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Account,
      AccountStatusLog,
      Payment,
      PromisePayment,
      SmsLog,
    ]),
    ClientModule,
    PaymentModule,
    FileModule,
    forwardRef(() => PromisePaymentModule),
    forwardRef(() => NoteModule),
    forwardRef(() => BatchModule),
    ContactNumberModule,
  ],
  controllers: [AccountController],
  providers: [AccountService],
  exports: [AccountService],
})
export class AccountModule {}
