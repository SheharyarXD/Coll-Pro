import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Account } from '../../account/entities/account.entity';
import { User } from '../../user/entities/user.entity';
import { Campaign } from '../../campaign/entities/campaign.entity';

export enum CallType {
  OUTBOUND = 'outbound',
  INBOUND = 'inbound',
}

export enum CallStatus {
  COMPLETED = 'completed',
  MISSED = 'missed',
  BUSY = 'busy',
  NO_ANSWER = 'no-answer',
  FAILED = 'failed',
}

@Entity('call_records')
export class CallRecord {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'phone_number' })
  phoneNumber: string;

  @Column({ name: 'call_type', type: 'enum', enum: CallType })
  callType: CallType;

  @Column({ name: 'start_time', type: 'timestamp', nullable: true })
  startTime: Date;

  @Column({ name: 'end_time', type: 'timestamp', nullable: true })
  endTime: Date;

  @Column({ name: 'duration', type: 'int' })
  duration: number; // in seconds

  @Column({ name: 'status', type: 'enum', enum: CallStatus })
  status: CallStatus;

  @Column({ name: 'caller_name' })
  callerName: string;

  @Column({ name: 'remark', nullable: true })
  remark?: string;

  @Column({ name: 'disposition', nullable: true })
  disposition?: string;
  @Column({ name: 'agent_id' })
  agentId: number | null;
  @Column({ name: 'campaign_id', nullable: true })
  campaignId: number | null;

  @ManyToOne(() => Campaign, (campaign) => campaign.callRecords, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'campaign_id' })
  campaign: Campaign;

  @ManyToOne(() => Account, (account) => account.callRecords, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'account_id' })
  account: Account;

  @ManyToOne(() => User, (agent) => agent.callRecords, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'agent_id' })
  agent: User;
}
