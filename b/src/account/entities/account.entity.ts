import { Crmmodule } from 'src/crmmodule/entities/crmmodule.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { BatchItem } from '../../batch/entities/batch_item.entity';
import { CallRecord } from '../../call-record/entities/call-record.entity';
import { Client } from '../../client/entities/client.entity';
import { ContactNumber } from '../../contact-number/entities/contact-number.entity';
import { Note } from '../../note/entities/note.entity';
import { Payment } from '../../payment/entities/payment.entity';
import { Product } from '../../products/entities/product.entity';
import { PromisePayment } from '../../promise-payment/entities/promise-payment.entity';
import { User } from '../../user/entities/user.entity';
import { CampaignItems } from '../../campaign/entities/campaign-items.entity';
import { AccountStatusLog } from './account-status-log.entity';

@Entity('accounts')
@Index('idx_accounts_customerId_pinfl_contractNumber', [
  'customerId',
  'pinfl',
  'contractNumber',
])
@Index('idx_account_status', ['status'])
@Index('idx_account_full_name', ['fullName'])
@Index('idx_account_dates', [
  'contractDate',
  'nextPaymentDate',
  'lastPaymentDate',
])
export class Account {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'customer_id' })
  customerId: string;

  @Column({ name: 'passport_info', nullable: true })
  passportInfo: string;

  @Column({ name: 'pinfl', nullable: true })
  pinfl: string;

  @Column({ name: 'contract_number', nullable: true })
  contractNumber: string;

  @Column({ name: 'contract_date', type: 'datetime', nullable: true })
  contractDate: string;

  @Column({ name: 'full_name', nullable: true })
  fullName: string;

  @Column({ name: 'date_of_birth', type: 'date', nullable: true })
  dateOfBirth: Date;

  @Column({ name: 'age', type: 'int', nullable: true })
  age: number;

  @Column({ name: 'place_of_work', nullable: true })
  placeOfWork: string;

  @Column({ name: 'phone1', nullable: true })
  phone1: string;

  @Column({ name: 'phone2', nullable: true })
  phone2: string;

  @Column({ name: 'email', nullable: true })
  email: string;

  @Column({ name: 'additional_contacts', type: 'text', nullable: true })
  additionalContacts: string;

  @Column({ name: 'additional_contact_phone', nullable: true })
  additionalContactPhone: string;
  @Column({
    name: 'total_amount',
    type: 'decimal',
    precision: 15,
    scale: 2,
    nullable: true,
    default: 0,
  })
  totalAmount: number;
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
  @Column({ name: 'last_contact_date', type: 'datetime', nullable: true })
  lastContactDate: Date;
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
  @Column({ nullable: true, default: 1 })
  status: number;

  @Column({ nullable: true })
  region: string;

  @Column({ name: 'address', type: 'text', nullable: true })
  address: string;

  @Column({ nullable: true, default: 'LOW' })
  priority: string;

  @Column({ name: 'new_ic', nullable: true, default: null })
  newIC: string;

  @Column({ name: 'old_ic', nullable: true, default: null })
  oldIC: string;
  @Column({ name: 'risk_score', nullable: true, default: 0 })
  riskScore: number;

  @Column({ name: 'contact_preference', nullable: true, default: 'phone' })
  contactPreference: string;

  @Column({ name: 'source_of_debt', nullable: true })
  sourceOfDebt: string;

  @Column({
    name: 'update_reason',
    type: 'text',
    nullable: true,
    default: null,
  })
  updateReason: string;
  @Column({ name: 'last_remark', nullable: true })
  lastRemark: string;
  @Column({ name: 'is_campaign', nullable: true, default: false })
  isCampaign: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'batch_id', nullable: true, default: null })
  batchId: number;

  @OneToMany(() => BatchItem, (attr) => attr.account, {
    cascade: ['insert'], // Only allow cascade on insert, not update/remove
    eager: false,
  })
  batchItems: BatchItem[];

  @Column({ name: 'client_id', nullable: true, default: null })
  clientId?: number;
  @ManyToOne(() => Client, (client) => client.accounts, {
    eager: false, // Fetch manually when needed
  })
  @JoinColumn({ name: 'client_id' })
  client: Client;

  @Column({ name: 'agent_id', nullable: true, default: null })
  agentId: number;

  @ManyToOne(() => User, (user) => user.accounts, {
    onDelete: 'SET NULL',
    nullable: true,
    eager: false,
  })
  @JoinColumn({ name: 'agent_id' })
  agent: User;

  @OneToMany(() => CallRecord, (call) => call.account, {
    cascade: ['insert'],
    eager: false,
  })
  callRecords: CallRecord[];

  @OneToMany(() => Payment, (payment) => payment.account, {
    cascade: ['insert'],
    eager: false,
  })
  payments: Payment[];

  @OneToMany(() => Note, (note) => note.account, {
    cascade: ['insert'],
    eager: false,
  })
  notes: Note[];

  @OneToMany(() => ContactNumber, (contactNumber) => contactNumber.account, {
    cascade: ['insert'], // Allow insert if needed
    eager: false,
  })
  contactNumbers: ContactNumber[];

  @OneToMany(() => Product, (products) => products.account, {
    cascade: ['insert'],
    eager: false,
  })
  products: Product[];

  @OneToMany(() => PromisePayment, (promise) => promise.account, {
    cascade: ['insert'],
    eager: false,
  })
  promises: PromisePayment[];

  @ManyToOne(() => Crmmodule, {
    cascade: ['insert'],
    eager: false,
  })
  @JoinColumn({ name: 'module_id' })
  crmModule: Crmmodule;
  @OneToMany(() => CampaignItems, (ci) => ci.account)
  campaignItems: CampaignItems[];
  @OneToMany(
    () => AccountStatusLog,
    (accountStatusLog) => accountStatusLog.account,
  )
  statusLogs: AccountStatusLog[];
}
