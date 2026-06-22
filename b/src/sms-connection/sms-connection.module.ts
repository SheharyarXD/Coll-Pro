import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SmsConnectionController } from './sms-connection.controller';
import { SmsConnectionService } from './sms-connection.service';
import { SmsConnection } from './entities/sms-connection.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SmsConnection])],
  controllers: [SmsConnectionController],
  providers: [SmsConnectionService],
  exports: [SmsConnectionService, TypeOrmModule],
})
export class SmsConnectionModule {}
