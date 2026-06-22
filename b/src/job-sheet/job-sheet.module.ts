// src/job-sheet/job-sheet.module.ts
import { Module } from '@nestjs/common';
import { JobSheetService } from './job-sheet.service';
import { JobSheetController } from './job-sheet.controller';
import { CaseModule } from '../case/case.module';

@Module({
  imports: [CaseModule],
  controllers: [JobSheetController],
  providers: [JobSheetService],
})
export class JobSheetModule {}
