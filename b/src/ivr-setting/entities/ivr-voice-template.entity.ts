import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Client } from '../../client/entities/client.entity';

@Entity('ivr_voice_templates')
export class IvrVoiceTemplate {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ name: 'client_id', nullable: true })
  clientId: number;

  @Column({ name: 'group_id', nullable: true })
  groupId: number;

  @Column({ name: 'type_of_user_id', nullable: true })
  typeOfUserId: number;

  @Column({ name: 'requires_ptp', type: 'tinyint', width: 1, default: 0 })
  requiresPtp: boolean;

  @Column({ name: 'updated_by', nullable: true })
  updatedBy: number;

  @ManyToOne(() => Client)
  @JoinColumn({ name: 'client_id' })
  client: Client;

  @Column({ name: 'created_by', nullable: true })
  createdBy: number;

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

