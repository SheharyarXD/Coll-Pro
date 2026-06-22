import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Account } from '../../account/entities/account.entity';
import { User } from '../../user/entities/user.entity';
import { SkipTraceNotes } from './skip-trace-notes.entity';

@Entity('skip_traces')
export class SkipTrace {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'original_phone', nullable: true, default: null })
  originalPhone?: string;

  @Column({ name: 'current_phone', nullable: true, default: null })
  currentPhone?: string;

  @Column()
  status: string;

  @Column({ name: 'trace_progress', nullable: true, default: null })
  traceProgress?: number;

  @Column({ name: 'trace_start_time', nullable: true, default: null })
  traceStartTime?: string;

  @Column({ name: 'attempt_count', nullable: true, default: 0 })
  attemptCount?: number;

  @Column({ name: 'notes', nullable: true, default: null })
  notes?: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'requested_by' })
  requestedBy: User;

  @Column({ name: 'requested_by' })
  requestedById: number;

  @Column({ name: 'account_id' })
  accountId: number;

  @ManyToOne(() => Account, {
    cascade: false,
    eager: false,
  })
  @JoinColumn({ name: 'account_id' })
  account: Account;

  @OneToMany(
    () => SkipTraceNotes,
    (skipTraceNotes) => skipTraceNotes.skipTrace,
    {
      cascade: false,
      eager: false,
    },
  )
  skipTraceNotes?: SkipTraceNotes[];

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
}
