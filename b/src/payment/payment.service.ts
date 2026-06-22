import { Injectable } from '@nestjs/common';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Payment } from './entities/payment.entity';
import { DeepPartial, FindOptionsWhere, Repository } from 'typeorm';
import { PickKeysByType } from 'typeorm/common/PickKeysByType';
import { Account } from '../account/entities/account.entity';
@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(Account)
    private readonly accountRepo: Repository<Account>,
  ) {}
  async create(createPaymentDto: DeepPartial<Payment>) {
    let payment = this.paymentRepo.create(createPaymentDto);
    payment = await this.paymentRepo.save(payment);
    const accountId = createPaymentDto.account
      ? createPaymentDto.account.id
      : createPaymentDto.accountId;
    if (payment.status == 'completed' && accountId) {
      await this.accountRepo.update(accountId, {
        lastPaymentDate: createPaymentDto.paymentDate,
        lastPaymentAmount: createPaymentDto.amount,
      });
    }
    return payment;
  }

  async findAll(where?: FindOptionsWhere<Payment>, relations: string[] = []) {
    return await this.paymentRepo.find({
      where: where || {},
      relations: ['account', 'account.client', ...relations],
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findOne(id: number) {
    return await this.paymentRepo.findOne({
      where: { id },
      relations: ['account'],
    });
  }

  async update(id: number, updatePaymentDto: UpdatePaymentDto) {
    const payment = await this.paymentRepo.findOne({ where: { id } });
    if (!payment) throw new Error('Payment not found');
    const updatedPayment = this.paymentRepo.merge(payment, updatePaymentDto);
    return await this.paymentRepo.save(updatedPayment);
  }

  async remove(id: number) {
    return await this.paymentRepo.delete(id);
  }

  async sum<K extends PickKeysByType<Payment, number>>(
    column: K = 'amount' as K,
    where?: FindOptionsWhere<Payment>,
  ) {
    return await this.paymentRepo.sum(column, where ?? {});
  }
}
