import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Campaign } from './campaign.entity';
import { Account } from '../../account/entities/account.entity';

@Entity('campaign_items')
export class CampaignItems {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'campaign_id' })
  campaignId: number;
  @ManyToOne(() => Campaign, (campaign) => campaign.items, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'campaign_id' })
  campaign: Campaign;
  @Column({ name: 'account_id' })
  accountId: number;
  @ManyToOne(() => Account, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'account_id' })
  account: Account;

  @Column({ name: 'number', type: 'varchar', length: 255 })
  number: number;
  @Column({ name: 'status', type: 'tinyint', default: 0, nullable: true })
  status: number;
  @Column({
    name: 'call_duration',
    type: 'integer',
    default: 0,
    nullable: true,
  })
  callDuration: number;

  @Column({
    name: 'lead_id',
    type: 'integer',
    nullable: true,
    default: null,
  })
  leadId: number;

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
