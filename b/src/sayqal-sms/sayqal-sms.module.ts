import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SmsService } from './sayqal-sms.service';
import { SmsController } from './sayqal-sms.controller';
import { SmsConnection } from '../sms-connection/entities/sms-connection.entity';
import { Account } from '../account/entities/account.entity';
import { SmsLog } from './entities/sms-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SmsConnection, Account, SmsLog])],
  controllers: [SmsController],
  providers: [SmsService],
})
export class SmsModule {}
