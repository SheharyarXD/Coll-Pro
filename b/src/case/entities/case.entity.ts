import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Account } from '../../account/entities/account.entity';
import { Status } from '../../status/entities/status.entity';
import { User } from '../../user/entities/user.entity';

@Entity('cases')
export class Case {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    name: 'original_amount',
    type: 'float',
    transformer: {
      to: (value: number): number => value,
      from: (value: unknown): number => {
        if (typeof value === 'string') {
          return parseFloat(value) || 0;
        }
        if (typeof value === 'number') {
          return value;
        }
        return 0;
      },
    },
  })
  originalAmount: number;

  @Column({
    name: 'current_balance',
    type: 'float',
    transformer: {
      to: (value: number): number => value,
      from: (value: unknown): number => {
        if (typeof value === 'string') {
          return parseFloat(value) || 0;
        }
        if (typeof value === 'number') {
          return value;
        }
        return 0;
      },
    },
  })
  currentBalance: number;

  @Column({ name: 'days_past_due' })
  daysPastDue: number;

  @Column({ name: 'last_payment_date', type: 'timestamp', nullable: true })
  lastPaymentDate: Date;

  @Column({
    name: 'collection_stage',
    type: 'enum',
    enum: [
      'pre_legal',
      'legal_notice',
      'legal_action',
      'judgment',
      'enforcement',
    ],
    default: 'pre_legal',
  })
  collectionStage: string;

  @Column({
    type: 'enum',
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium',
  })
  priority: string;

  @ManyToOne(() => Status, {
    eager: true,
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'status_id' })
  status: Status;

  @Column({ name: 'next_action', nullable: true })
  nextAction: string;

  @Column({ name: 'next_action_date', type: 'timestamp', nullable: true })
  nextActionDate: Date;

  @Column({ name: 'contact_attempts', default: 0 })
  contactAttempts: number;

  @Column({ name: 'last_contact_date', type: 'timestamp', nullable: true })
  lastContactDate: Date;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @ManyToOne(() => Account, {
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'account_id' })
  account: Account;

  @Column({ name: 'account_id' })
  accountId: number;

  @ManyToOne(() => User, {
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE',
    nullable: true,
  })
  @JoinColumn({ name: 'agent_id' })
  agent: User;

  @Column({ name: 'agent_id', nullable: true })
  agentId: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

//make sure that the entity properties match the database columns and the relations are properly defined like for  debtorName: string; debtorId: string; accountNumber: string; we will be getting data from other tables so we need to define relations properly
// {
// id,
// original_balance,
// current_balance,
// days_past_due,
// last_payment_date,
// collection_stage,
// priority,
// next_action,
// next_action_date,
// contact_attemps,
// last_contact_date, //from promise-to-pay created at date
// notes,
// account_id,// relation Many to One with Account
// agent_id, // relation Many to One with User
// }

//frontend type that the backend should return we can use dto to map the entity to this type
// export interface HardCollectionCase {
//   id: string;
//   debtorName: string;
//   debtorId: string;
//   accountNumber: string;
//   originalAmount: number;
//   currentBalance: number;
//   daysPastDue: number;
//   lastPaymentDate: string;
//   collectionStage: 'pre_legal' | 'legal_notice' | 'legal_action' | 'judgment' | 'enforcement';
//   assignedCollector: string;
//   priority: 'low' | 'medium' | 'high' | 'urgent';
//   status: 'active' | 'on_hold' | 'settled' | 'written_off' | 'legal_pending';
//   nextAction: string;
//   nextActionDate: string;
//   contactAttempts: number;
//   lastContactDate: string;
//   notes: string;
//   remarks?: CollectionRemark[];
//   products?: CaseProduct[];
//   createdDate: string;
//   updatedDate: string;
//   fieldVisitPhone?: string;
//   debtorPhone?: string;
//   debtorEmail?: string;
//   debtorAddress?: string;
//   coordinates?: {
//     latitude: number;
//     longitude: number;
//   };
//   fieldVisitScheduled?: boolean;
//   fieldVisitDate?: string;
//   fieldVisitNotes?: string;
//   tags?: string[];
//   paymentHistory?: Array<{
//     id: string;
//     amount: number;
//     date: string;
//     method: string;
//     reference: string;
//   }>;
//   legalStatus?: string;
//   legalNotes?: string;
//   interestRate?: number;
//   penaltyAmount?: number;
//   totalAmountDue?: number;
//   alternativeContacts?: Array<{
//     name: string;
//     phone?: string;
//     email?: string;
//     relationship: string;
//   }>;
//   timeline?: Array<{
//     action: string;
//     description: string;
//     timestamp: string;
//     user?: string;
//   }>;
// }
