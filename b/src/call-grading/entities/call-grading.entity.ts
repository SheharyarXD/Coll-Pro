import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CallRecord } from '../../call-record/entities/call-record.entity';
import { User } from '../../user/entities/user.entity';

@Entity('call_grading')
export class CallGrading {
  @PrimaryGeneratedColumn()
  id: number;

  // 1:1 relationship with CallRecord
  @OneToOne(() => CallRecord, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'call_record_id' })
  callRecord: CallRecord;

  // JSON field for grading criteria
  @Column({ type: 'json', nullable: true })
  criteria: {
    greetingsAndFarewells: number;
    ethicsAndListening: number;
    callStatus: number;
    debtNotification: number;
    argument: number;
    demands: number;
    resultsAndPaymentMethods: number;
  };

  @Column({ type: 'float', default: 0 })
  totalScore: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  result: string;

  @Column({ type: 'text', nullable: true })
  remark: string;

  
  @Column({ name:'recording_url',type: 'text', nullable: true })
  recordingUrl: string;

  // Who graded this call
  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'graded_by' })
  gradedBy?: User;

  @CreateDateColumn({ name: 'graded_at' })
  gradedAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
  
}
