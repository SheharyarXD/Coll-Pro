import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Account } from 'src/account/entities/account.entity';

@Entity('sms_logs')
export class SmsLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  connection_id?: number;


  @Column({ nullable: true })
  phone?: string;

  @Column({ type: 'text' })
  text: string;

  @Column({ type: 'json', nullable: true })
  payload?: any;

  @Column({ type: 'json', nullable: true })
  response?: any;

  @Column({ nullable: true })
  status?: string;

  @Column({ default: false })
  scheduled: boolean;

  @Column({ name: 'scheduled_at', type: 'timestamp', nullable: true })
  scheduledAt?: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @Column({ name: 'user_id', nullable: true })
  userId?: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user?: User;

  
  @Column({ name: 'account_id', nullable: true })
  account_id?: number;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn({ name: 'account_id' })
  account?: Account;
}
