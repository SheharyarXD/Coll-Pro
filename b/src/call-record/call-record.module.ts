import { Module } from '@nestjs/common';
import { CallRecordService } from './call-record.service';
import { CallRecordController } from './call-record.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CallRecord } from './entities/call-record.entity';
import { AccountModule } from '../account/account.module';
import { StatusModule } from '../status/status.module';
import { SkipTraceModule } from '../skip-trace/skip-trace.module';
import { CampaignModule } from '../campaign/campaign.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([CallRecord]),
    AccountModule,
    StatusModule,
    SkipTraceModule,
    CampaignModule,
  ],
  controllers: [CallRecordController],
  providers: [CallRecordService],
  exports: [CallRecordService, TypeOrmModule],
})
export class CallRecordModule {}
