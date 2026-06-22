import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Account } from './account.entity';

@Entity('account_status_logs')
@Index('idx_account_status_logs_account_id', ['accountId'])
@Index('idx_account_status_logs_status_id', ['statusId'])
@Index('idx_account_status_logs_created_at', ['createdAt'])
export class AccountStatusLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id', type: 'int', nullable: true })
  userId?: number | null;

  @Column({ name: 'account_id' })
  accountId: number;

  @Column({ name: 'previous_status_id', type: 'int', nullable: true })
  previousStatusId?: number | null;

  @Column({ name: 'status_id', type: 'int', nullable: true })
  statusId?: number | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Account, (account) => account.statusLogs, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'account_id' })
  account: Account;
}
