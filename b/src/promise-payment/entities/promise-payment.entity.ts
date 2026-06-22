import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { PaymentMethod } from '../../payment-method/entities/payment-method.entity';
import { User } from '../../user/entities/user.entity';
import { Account } from '../../account/entities/account.entity';
import { Payment } from '../../payment/entities/payment.entity';

export enum PromisePaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  FULFILLED = 'fulfilled',
  BROKEN = 'broken',
  ESCALATED = 'escalated',
}

@Entity('promise_payments')
export class PromisePayment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'account_id' })
  accountId: number;

  @ManyToOne(() => Account, { eager: true })
  @JoinColumn({ name: 'account_id' })
  account: Account;

  @Column({ name: 'phone_number' })
  phoneNumber: string;

  @Column('decimal', { precision: 15, scale: 2 })
  amount: number;

  @Column('decimal', { name: 'total_amount', precision: 15, scale: 2 })
  totalAmount: number;

  @Column({ name: 'promise_date', type: 'date' })
  promiseDate: Date;

  @ManyToOne(() => PaymentMethod, { eager: true })
  @JoinColumn({ name: 'payment_method_id' })
  paymentMethod: PaymentMethod;

  @Column({ name: 'agent_id' })
  agentId?: number | null;
  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: 'agent_id' })
  agent: User;

  @Column({ type: 'text', nullable: true })
  remark: string;

  @Column({
    type: 'enum',
    enum: PromisePaymentStatus,
    default: PromisePaymentStatus.PENDING,
  })
  status: PromisePaymentStatus;

  @Column({
    name: 'created_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt: Date;

  @Column({ name: 'is_processed', type: 'boolean', default: false })
  isProcessed: boolean;

  @OneToMany(() => Payment, (payment) => payment.promisePayment)
  payments: Payment;
}
