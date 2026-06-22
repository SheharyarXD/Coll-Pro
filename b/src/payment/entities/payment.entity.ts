import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Account } from '../../account/entities/account.entity';
import { PromisePayment } from '../../promise-payment/entities/promise-payment.entity';

@Entity({ name: 'payments' })
export class Payment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'debtor_name' })
  debtorName: string;

  @Column({ name: 'contract_number' })
  contractNumber: string;

  @Column({ name: 'payment_date' })
  paymentDate: Date;

  @Column({ name: 'amount', type: 'decimal', precision: 15, scale: 2 })
  amount: number;

  @Column({
    name: 'fees',
    type: 'decimal',
    precision: 15,
    scale: 2,
    default: 0,
    nullable: true,
  })
  fees?: number;

  @Column({ name: 'payment_method' })
  paymentMethod: string;

  @Column({ name: 'collector_name' })
  collectorName: string;

  @Column({ name: 'status' })
  status: string;

  @Column({ name: 'transaction_id', nullable: true })
  transactionId?: string;

  @Column({
    name: 'original_debt_amount',
    type: 'decimal',
    precision: 15,
    scale: 2,
    nullable: true,
  })
  originalDebtAmount?: number;

  @Column({
    name: 'remaining_debt_amount',
    type: 'decimal',
    precision: 15,
    scale: 2,
    nullable: true,
  })
  remainingDebtAmount?: number;

  @Column({ name: 'debtor_phone', nullable: true })
  debtorPhone?: string;

  @Column({ name: 'debtor_email', nullable: true })
  debtorEmail?: string;

  @Column({
    name: 'created_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt: Date;

  @Column({
    name: 'updated_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updatedAt: Date;

  @Column({ name: 'account_id' })
  accountId: number;
  @ManyToOne(() => Account, (account) => account.payments)
  @JoinColumn({ name: 'account_id' })
  account: Account;

  @Column({ name: 'promise_payment_id', nullable: true, default: null })
  promisePaymentId?: number | null;

  @ManyToOne(() => PromisePayment, (promisePayment) => promisePayment.payments)
  @JoinColumn({ name: 'promise_payment_id' })
  promisePayment: PromisePayment;
}
