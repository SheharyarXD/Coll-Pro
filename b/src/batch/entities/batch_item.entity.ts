import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Batch } from './batch.entity';
import { BatchItemAttribute } from './batch-item-attribute.entity';
import { JoinColumn } from 'typeorm';
import { Account } from '../../account/entities/account.entity';

@Entity('batch_items')
export class BatchItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'customer_id' })
  customerId: string;

  @Column({ name: 'full_name', nullable: true })
  fullName: string;

  @Column({ name: 'date_of_birth', type: 'date', nullable: true })
  dateOfBirth: Date;
  @Column({ name: 'age', nullable: true })
  age: number;
  @Column({ name: 'place_of_work', nullable: true })
  placeOfWork: string;

  @Column({ name: 'product_name', type: 'text', nullable: true })
  productName: string;

  @Column({ name: 'product_model', type: 'text', nullable: true })
  productModel: string;

  @Column({ name: 'phone1', nullable: true })
  phone1: string;

  @Column({ name: 'phone2', nullable: true })
  phone2: string;

  @Column({ name: 'email', nullable: true })
  email: string;

  @Column({ name: 'additional_contacts', nullable: true })
  additionalContacts: string;

  @Column({ name: 'additional_contact_phone', nullable: true })
  additionalContactPhone: string;

  @Column({ name: 'passport_info', nullable: true })
  passportInfo: string;

  @Column({ name: 'pinfl', nullable: true })
  pinfl: string;

  @Column({ name: 'contract_number', nullable: true })
  contractNumber: string;

  @Column({ name: 'contract_date', type: 'datetime', nullable: true })
  contractDate: string;
  @Column({
    name: 'total_amount',
    type: 'decimal',
    precision: 15,
    scale: 2,
    nullable: true,
    default: 0,
  })
  @Column({
    name: 'total_debt',
    type: 'decimal',
    precision: 15,
    scale: 2,
    nullable: true,
    default: 0,
  })
  totalDebt: number;

  @Column({
    name: 'fees',
    type: 'decimal',
    precision: 15,
    scale: 2,
    nullable: true,
    default: 0,
  })
  fees: number;
  @Column({
    name: 'overdue_debt',
    type: 'decimal',
    precision: 15,
    scale: 2,
    nullable: true,
    default: 0,
  })
  overdueDebt: number;

  @Column({ name: 'days_overdue', nullable: true, default: 0 })
  daysOverdue: string;

  @Column({ name: 'next_payment_date', type: 'datetime', nullable: true })
  nextPaymentDate: Date;

  @Column({ name: 'last_payment_date', type: 'datetime', nullable: true })
  lastPaymentDate: Date;

  @Column({
    name: 'last_payment_amount',
    type: 'decimal',
    precision: 15,
    scale: 2,
    nullable: true,
    default: 0,
  })
  lastPaymentAmount: number;

  @Column({ nullable: true })
  status: string;

  @Column({ nullable: true })
  region: string;

  @Column({ nullable: true })
  address: string;

  @Column({ name: 'source_of_debt', nullable: true })
  sourceOfDebt: string;
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
  @ManyToOne(() => Batch, (batch) => batch.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'batch_id' })
  batch: Batch;

  @ManyToOne(() => Account, (account) => account.batchItems)
  @JoinColumn({ name: 'account_id' })
  account: Account;

  @OneToMany(() => BatchItemAttribute, (attr) => attr.batchItem, {
    cascade: ['insert'], // <-- This is key for bulk insert of child
    eager: false,
  })
  attributes: BatchItemAttribute[];
}
