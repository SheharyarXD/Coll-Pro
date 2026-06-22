import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../user/entities/user.entity';
import { FieldVisitAttachment } from './entities/field-visit-attachment.entity';
import { FieldVisitReport } from './entities/field-visit-report.entity';
import { FieldVisitTask } from './entities/field-visit-task.entity';
import { FieldVisitController } from './field-visit.controller';
import { FieldVisitService } from './field-visit.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      FieldVisitTask,
      FieldVisitReport,
      FieldVisitAttachment,
      User,
    ]),
  ],
  controllers: [FieldVisitController],
  providers: [FieldVisitService],
  exports: [FieldVisitService],
})
export class FieldVisitModule {}
