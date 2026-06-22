import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { PromisePayment } from './entities/promise-payment.entity';
import { CreatePromisePaymentDto } from './dto/create-promise-payment.dto';
import { UpdatePromisePaymentDto } from './dto/update-promise-payment.dto';
import { Account } from '../account/entities/account.entity';
import { User } from '../user/entities/user.entity';
import { PaymentMethod } from '../payment-method/entities/payment-method.entity';

@Injectable()
export class PromisePaymentService {
  constructor(
    @InjectRepository(PromisePayment)
    private readonly promisePaymentRepo: Repository<PromisePayment>,
    @InjectRepository(Account)
    private readonly accountRepo: Repository<Account>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(PaymentMethod)
    private readonly paymentMethodRepo: Repository<PaymentMethod>,
  ) {}

  async create(dto: CreatePromisePaymentDto): Promise<PromisePayment> {
    const account = await this.accountRepo.findOneBy({ id: dto.accountId });
    const agent = await this.userRepo.findOneBy({ id: dto.agentId });
    const paymentMethod = await this.paymentMethodRepo.findOneBy({
      id: dto.paymentMethodId,
    });

    if (!account) throw new NotFoundException('Account not found');
    if (!agent) throw new NotFoundException('Agent not found');
    if (!paymentMethod) throw new NotFoundException('Payment Method not found');

    const promise = this.promisePaymentRepo.create({
      account,
      agent,
      paymentMethod,
      phoneNumber: dto.phoneNumber,
      amount: dto.amount,
      totalAmount: dto.amount,
      promiseDate: dto.promiseDate,
      remark: dto.remark,
    });
    await this.accountRepo.update(account.id, {
      nextPaymentDate: dto.promiseDate,
    });
    return this.promisePaymentRepo.save(promise);
  }

  findAll(): Promise<PromisePayment[]> {
    return this.promisePaymentRepo.find();
  }

  async findOne(id: number, relations: string[] = []): Promise<PromisePayment> {
    const promise = await this.promisePaymentRepo.findOne({
      where: { id },
      relations: relations,
    });
    if (!promise) throw new NotFoundException('Promise payment not found');
    return promise;
  }

  async findOneByWhere(
    where: FindOptionsWhere<any>,
    relations: string[] = [],
  ): Promise<PromisePayment | null> {
    const promise = await this.promisePaymentRepo.findOne({
      where: where,
      relations: relations,
    });
    return promise;
  }

  async update(
    id: number,
    dto: UpdatePromisePaymentDto,
  ): Promise<PromisePayment> {
    const promise = await this.findOne(id);

    if (dto.accountId) {
      const account = await this.accountRepo.findOneBy({ id: dto.accountId });
      if (!account) {
        throw new NotFoundException('Account not found');
      }
      promise.account = account;
    }
    if (dto.agentId) {
      const agent = await this.userRepo.findOneBy({ id: dto.agentId });
      if (!agent) {
        throw new NotFoundException('Agent not found');
      }
      promise.agent = agent;
    }
    if (dto.paymentMethodId) {
      const paymentMethod = await this.paymentMethodRepo.findOneBy({
        id: dto.paymentMethodId,
      });
      if (!paymentMethod) {
        throw new NotFoundException('Payment Method not found');
      }
      promise.paymentMethod = paymentMethod;
    }
    if (dto.phoneNumber !== undefined) promise.phoneNumber = dto.phoneNumber;
    if (dto.amount !== undefined) promise.amount = dto.amount;
    if (dto.promiseDate !== undefined)
      promise.promiseDate = new Date(dto.promiseDate);
    if (dto.remark !== undefined) promise.remark = dto.remark;
    if (dto.status !== undefined) promise.status = dto.status;
    return await this.promisePaymentRepo.save(promise);
  }

  async remove(id: number): Promise<void> {
    const promise = await this.findOne(id);
    await this.promisePaymentRepo.remove(promise);
  }
}
