// src/case-payments/case-payments.service.ts

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CasePayment, PaymentStatus } from './entities/case-payment.entity';
import { CreateCasePaymentDto } from './dto/create-case-payment.dto';
import { Case } from '../case/entities/case.entity';

@Injectable()
export class CasePaymentsService {
  constructor(
    @InjectRepository(CasePayment)
    private paymentRepo: Repository<CasePayment>,
    @InjectRepository(Case)
    private caseRepo: Repository<Case>,
  ) {}

  async addPayment(caseId: number, dto: CreateCasePaymentDto) {
    const payment = this.paymentRepo.create({
      ...dto,
      caseId,
      status: PaymentStatus.PENDING,
    });

    return this.paymentRepo.save(payment);
  }

  async getPaymentsByCase(caseId: number) {
    return this.paymentRepo.find({
      where: { caseId },
      order: { paymentDate: 'DESC' },
    });
  }

  async approvePayment(paymentId: number) {
    const payment = await this.paymentRepo.findOne({
      where: { id: paymentId },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    payment.status = PaymentStatus.APPROVED;
    payment.rejectionReason = undefined;

    return this.paymentRepo.save(payment);
  }

  async rejectPayment(paymentId: number, reason?: string) {
    const payment = await this.paymentRepo.findOne({
      where: { id: paymentId },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    payment.status = PaymentStatus.REJECTED;
    payment.rejectionReason = reason ?? 'Rejected by admin';

    return this.paymentRepo.save(payment);
  }
}
