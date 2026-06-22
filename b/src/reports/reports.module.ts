import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { Account } from '../account/entities/account.entity';
import { Payment } from '../payment/entities/payment.entity';
import { PromisePayment } from '../promise-payment/entities/promise-payment.entity';
import { CallRecord } from '../call-record/entities/call-record.entity';
import { User } from '../user/entities/user.entity';
import { Note } from '../note/entities/note.entity';
import { FieldVisitReport } from '../field-visit/entities/field-visit-report.entity';
import { SmsLog } from '../sayqal-sms/entities/sms-log.entity';
import { Client } from '../client/entities/client.entity';
import { UserLog } from '../auth/entities/user-log.entity';
import { Schedule } from '../schedule/schedule.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Account,
      Payment,
      PromisePayment,
      CallRecord,
      User,
      Note,
      FieldVisitReport,
      SmsLog,
      Client,
      UserLog,
      Schedule,
    ]),
  ],
  controllers: [ReportsController],
  providers: [ReportsService],
  exports: [ReportsService],
})
export class ReportsModule {}
