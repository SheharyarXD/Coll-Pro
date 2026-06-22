import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { FieldVisitAttachment } from './field-visit-attachment.entity';
import { FieldVisitReport } from './field-visit-report.entity';

@Entity('field_visit_tasks')
export class FieldVisitTask {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'case_id', type: 'varchar', length: 50 })
  caseId: string;

  @Column({ name: 'debtor_name', type: 'varchar', length: 255 })
  debtorName: string;

  @Column({ name: 'debtor_phone', type: 'varchar', length: 20, nullable: true })
  debtorPhone: string;

  @Column({ name: 'debtor_address', type: 'text', nullable: true })
  debtorAddress: string;

  @Column({ name: 'address', type: 'text', nullable: true })
  address: string;

  @Column({ name: 'coordinates_lat', type: 'decimal', precision: 10, scale: 7, nullable: true })
  coordinatesLat: number;

  @Column({ name: 'coordinates_lng', type: 'decimal', precision: 10, scale: 7, nullable: true })
  coordinatesLng: number;

  @Column({
    type: 'enum',
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium',
  })
  priority: 'low' | 'medium' | 'high' | 'urgent';

  @Column({
    type: 'enum',
    enum: ['pending', 'assigned', 'scheduled', 'in_progress', 'completed', 'cancelled'],
    default: 'pending',
  })
  status: 'pending' | 'assigned' | 'scheduled' | 'in_progress' | 'completed' | 'cancelled';

  @Column({ name: 'scheduled_date', type: 'date' })
  scheduledDate: string;

  @Column({ name: 'scheduled_time', type: 'time' })
  scheduledTime: string;

  @Column({ name: 'actual_start_time', type: 'timestamp', nullable: true })
  actualStartTime: Date;

  @Column({ name: 'actual_end_time', type: 'timestamp', nullable: true })
  actualEndTime: Date;

  @Column({
    name: 'visit_type',
    type: 'enum',
    enum: ['collection', 'verification', 'legal_notice', 'asset_check', 'repossession', 'other'],
    default: 'collection',
  })
  visitType: 'collection' | 'verification' | 'legal_notice' | 'asset_check' | 'repossession' | 'other';

  @Column({ name: 'assigned_agent_id', type: 'int', nullable: true })
  assignedAgentId: number;

  @Column({ name: 'assigned_agent', type: 'varchar', length: 255, nullable: true })
  assignedAgent: string;

  @Column({ type: 'text', nullable: true })
  instructions: string;

  @Column({ name: 'expected_amount', type: 'decimal', precision: 15, scale: 2, nullable: true })
  expectedAmount: number;

  @Column({
    name: 'actual_amount_collected',
    type: 'decimal',
    precision: 15,
    scale: 2,
    nullable: true,
  })
  actualAmountCollected: number;

  @Column({ name: 'estimated_duration', type: 'int', default: 30 })
  estimatedDuration: number;

  @Column({ name: 'actual_duration', type: 'int', nullable: true })
  actualDuration: number;

  @Column({
    type: 'enum',
    enum: ['payment_collected', 'promise_to_pay', 'no_contact', 'refused', 'address_wrong', 'other'],
    nullable: true,
  })
  outcome: 'payment_collected' | 'promise_to_pay' | 'no_contact' | 'refused' | 'address_wrong' | 'other';

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ name: 'created_by', type: 'varchar', length: 255 })
  createdBy: string;

  @CreateDateColumn({ name: 'created_date' })
  createdDate: Date;

  @UpdateDateColumn({ name: 'updated_date' })
  updatedDate: Date;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'assigned_agent_id' })
  agent: User;

  @OneToMany(() => FieldVisitReport, (report) => report.task)
  reports: FieldVisitReport[];

  @OneToMany(() => FieldVisitAttachment, (attachment) => attachment.task)
  attachments: FieldVisitAttachment[];

  // Virtual properties for API response
  coordinates?: {
    latitude: number;
    longitude: number;
  };

  visitHistory?: any[];
}
