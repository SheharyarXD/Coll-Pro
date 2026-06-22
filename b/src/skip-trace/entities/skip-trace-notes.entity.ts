import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { SkipTrace } from './skip-trace.entity';
import { User } from '../../user/entities/user.entity';

@Entity('skip_trace_notes')
export class SkipTraceNotes {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ type: 'text' })
  content: string;

  @Column()
  type: string;

  @Column()
  priority: string;

  @ManyToOne(() => SkipTrace, (skipTrace) => skipTrace.id)
  @JoinColumn({ name: 'skip_trace_id' })
  skipTrace: SkipTrace;

  @Column({ name: 'skip_trace_id' })
  skipTraceId: number;

  @ManyToOne(() => User, { cascade: false, eager: false })
  @JoinColumn({ name: 'created_by' })
  createdBy: User;

  @Column({ name: 'created_by' })
  createdById: number;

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
