import { Crmmodule } from 'src/crmmodule/entities/crmmodule.entity';
import {
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('statuses')
export class Status {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ name: 'user_type', type: 'tinyint', nullable: true, default: 0 })
  userType?: number;

  @Column({ nullable: true })
  code?: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ nullable: true })
  color?: string;

  @Column({ nullable: true })
  flag?: string;

  @ManyToMany(() => Crmmodule, {
    cascade: true,
  })
  @JoinTable({
    name: 'status_modules',
    joinColumn: { name: 'status_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'module_id', referencedColumnName: 'id' },
  })
  modules: Crmmodule[];
}

export enum StatusEnum {
  New = 1,
  PTP = 2,
  ReuseToPay = 3,
  PromiseToPay = 5,
  Paid = 6,
  RefusedToPay = 7,
  ConnectionInterrupted = 8,
  WrongNumber = 9,
  PaymentReminder = 10,
  SuspectedFraud = 11,
  PaymentProblem = 12,
  RefuseToProvideInfo = 13,
  Incident = 14,
  WillPassInfoToDebtor = 15,
  HardCollection = 16,
  PTPKept = 17,
  PTPBroken = 18,
  Complete = 19,
  SkipTrace = 20,
  Unreachable = 21,
}
