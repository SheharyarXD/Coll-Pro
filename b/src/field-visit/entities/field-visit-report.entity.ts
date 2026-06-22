import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { FieldVisitTask } from './field-visit-task.entity';
import { User } from 'src/user/entities/user.entity';

@Entity('field_visit_reports')
export class FieldVisitReport {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'task_id', type: 'int' })
  taskId: number;

  @Column({ name: 'agent_id', type: 'int' })
  agentId: number;

  @Column({ name: 'visit_date', type: 'timestamp' })
  visitDate: Date;

  @Column({ name: 'arrival_time', type: 'timestamp', nullable: true })
  arrivalTime: Date;

  @Column({ name: 'departure_time', type: 'timestamp', nullable: true })
  departureTime: Date;

  @Column({ type: 'int', nullable: true })
  duration: number;

  @Column({
    type: 'enum',
    enum: [
      'payment_collected',
      'promise_to_pay',
      'no_contact',
      'refused',
      'address_wrong',
      'other',
    ],
  })
  outcome:
    | 'payment_collected'
    | 'promise_to_pay'
    | 'no_contact'
    | 'refused'
    | 'address_wrong'
    | 'other';

  @Column({
    name: 'payment_collected',
    type: 'decimal',
    precision: 15,
    scale: 2,
    default: 0,
  })
  paymentCollected: number;

  @Column({
    name: 'payment_method',
    type: 'enum',
    enum: ['cash', 'card', 'transfer', 'cheque', 'other'],
    nullable: true,
  })
  paymentMethod: 'cash' | 'card' | 'transfer' | 'cheque' | 'other';

  @Column({
    name: 'receipt_number',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  receiptNumber: string;

  @Column({ name: 'debtor_present', type: 'boolean', default: false })
  debtorPresent: boolean;

  @Column({
    name: 'contact_person',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  contactPerson: string;

  @Column({
    name: 'contact_relation',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  contactRelation: string;

  @Column({ name: 'debtor_situation', type: 'text', nullable: true })
  debtorSituation: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'json', nullable: true })
  photos: string[];

  @Column({ type: 'text', nullable: true })
  signature: string;

  @Column({
    name: 'location_lat',
    type: 'decimal',
    precision: 10,
    scale: 7,
    nullable: true,
  })
  locationLat: number;

  @Column({
    name: 'location_lng',
    type: 'decimal',
    precision: 10,
    scale: 7,
    nullable: true,
  })
  locationLng: number;

  @Column({ name: 'location_accuracy', type: 'int', nullable: true })
  locationAccuracy: number;

  @Column({ name: 'next_action', type: 'varchar', length: 255, nullable: true })
  nextAction: string;

  @Column({ name: 'next_visit_date', type: 'date', nullable: true })
  nextVisitDate: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => FieldVisitTask, (task) => task.reports)
  @JoinColumn({ name: 'task_id' })
  task: FieldVisitTask;

  @ManyToOne(() => User, (agent) => agent.fieldVisitLogs)
  @JoinColumn({ name: 'agent_id' })
  agent: User;

  // Virtual property for API response
  location?: {
    latitude: number;
    longitude: number;
    accuracy: number;
  };
}
