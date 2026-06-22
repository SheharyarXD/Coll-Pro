import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CallGradingService } from './call-grading.service';
import { CallGradingController } from './call-grading.controller';
import { CallGrading } from './entities/call-grading.entity';
import { CallRecord } from '../call-record/entities/call-record.entity';
import { NotificationService } from 'src/notification/notification.service';
import { User } from 'src/user/entities/user.entity';
// import { NotificationModule } from 'src/notification/notification.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([CallGrading, CallRecord,User]),
  ],
  controllers: [CallGradingController],
  providers: [CallGradingService],
  exports: [CallGradingService, TypeOrmModule],
})

export class CallGradingModule {}