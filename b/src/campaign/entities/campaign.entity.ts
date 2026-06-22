import {
  Column,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CampaignItems } from './campaign-items.entity';
import { User } from 'src/user/entities/user.entity';
import { CallRecord } from '../../call-record/entities/call-record.entity';
import { IvrVoiceFile } from '../../ivr-setting/entities/ivr-voice-file.entity';

@Entity('campaigns')
export class Campaign {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'varchar', length: 255 })
  name: string;
  @Column({ name: 'campaign_type', type: 'int' })
  type: number;
  @Column({ type: 'int', nullable: true })
  priority: number;
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  ratio: number;
  @Column({ name: 'max_call', type: 'int', nullable: true })
  maxCall: number;

  @Column({ name: 'strategy', type: 'varchar', nullable: true })
  strategy: string;

  @Column({ name: 'call_per_agent', type: 'int', nullable: true })
  callPerAgent: number;

  @Column({
    name: 'schedule_time',
    type: 'datetime',
    nullable: true,
    default: null,
  })
  scheduleTime?: Date | null;
  @Column({ type: 'varchar', length: 255, default: 'pending', nullable: true })
  status?: string;

  @Column({ name: 'ivr_voice_file_id', nullable: true, default: null })
  voiceFileId?: number;

  @ManyToOne(() => IvrVoiceFile, (ivrVoiceFile) => ivrVoiceFile.campaigns)
  @JoinColumn({ name: 'ivr_voice_file_id' })
  voiceFile: IvrVoiceFile;

  @Column({
    name: 'vici_dial_status',
    type: 'tinyint',
    default: 0,
    nullable: true,
  })
  viciDialStatus?: number;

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
  @OneToMany(() => CampaignItems, (item) => item.campaign, {
    cascade: ['insert'],
  })
  items: CampaignItems[];
  @OneToMany(() => CallRecord, (callRecords) => callRecords.campaign, {
    cascade: ['insert'],
  })
  callRecords: CallRecord[];
  @ManyToMany(() => User, (user) => user.campaigns)
  @JoinTable({
    name: 'campaign_agents', // pivot table name
    joinColumn: { name: 'campaign_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'user_id', referencedColumnName: 'id' },
  })
  users: User[];
}
