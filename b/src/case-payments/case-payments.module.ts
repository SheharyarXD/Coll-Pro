// src/case-payments/case-payments.module.ts

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CasePaymentsController } from './case-payments.controller';
import { CasePaymentsService } from './case-payments.service';
import { CasePayment } from './entities/case-payment.entity';
import { Case } from '../case/entities/case.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CasePayment, Case])],
  controllers: [CasePaymentsController],
  providers: [CasePaymentsService],
  exports: [CasePaymentsService],
})
export class CasePaymentsModule {}
