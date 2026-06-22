import { Module } from '@nestjs/common';
import { SkipTraceService } from './skip-trace.service';
import { SkipTraceController } from './skip-trace.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SkipTrace } from './entities/skip-trace.entity';
import { SkipTraceNotes } from './entities/skip-trace-notes.entity';
import { AccountModule } from '../account/account.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([SkipTrace, SkipTraceNotes]),
    AccountModule,
  ],
  controllers: [SkipTraceController],
  providers: [SkipTraceService],
  exports: [SkipTraceService, TypeOrmModule],
})
export class SkipTraceModule {}
