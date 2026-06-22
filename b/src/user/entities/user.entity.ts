import * as bcrypt from 'bcrypt';
import { Department } from 'src/department/department.entity';
import { Role } from 'src/role/entities/role.entity';
import {
  BeforeInsert,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Account } from '../../account/entities/account.entity';
import { Branch } from '../../branch/entities/branch.entity';
import { CallRecord } from '../../call-record/entities/call-record.entity';
import { Campaign } from '../../campaign/entities/campaign.entity';
import { Client } from '../../client/entities/client.entity';
import { FieldVisitReport } from '../../field-visit/entities/field-visit-report.entity';
import { Note } from '../../note/entities/note.entity';
import { PromisePayment } from '../../promise-payment/entities/promise-payment.entity';
import { Notification } from '../../notification/entities/notification.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255, unique: true })
  username: string;

  @Column({ name: 'phone_number', type: 'varchar', length: 40, nullable: true })
  phoneNumber: string;

  @Column()
  name: string;

  @Column({ name: 'password', type: 'varchar', length: 500 })
  password: string;

  @BeforeInsert()
  async hashPassword() {
    this.password = await bcrypt.hash(this.password, 10);
  }

  @Column({ default: 'active' })
  status: string;

  @Column({ name: 'is_approved', default: true })
  approved: boolean;

  @Column({ nullable: true })
  avatar: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  ext: string;

  @Column({
    name: 'live_status',
    type: 'varchar',
    nullable: true,
    default: 'Offline',
  })
  liveStatus: string;

  @Column({ name: 'last_login', type: 'timestamp', nullable: true })
  lastLogin: Date;

  @Column({ name: 'staff_no', type: 'varchar', length: 55, nullable: true })
  staffNo: string;

  @Column({ name: 'ic_number', type: 'varchar', length: 191, nullable: true })
  icNumber: string;

  @Column({ name: 'pinfl', type: 'varchar', length: 32, nullable: true })
  pinfl: string;

  @Column({
    name: 'passport_number',
    type: 'varchar',
    length: 32,
    nullable: true,
  })
  passportNumber: string;

  @Column({ name: 'passport_issue_date', type: 'date', nullable: true })
  passportIssueDate: Date | null;

  @Column({
    name: 'passport_issue_place',
    type: 'varchar',
    length: 191,
    nullable: true,
  })
  passportIssuePlace: string;

  @Column({ name: 'employee_address', type: 'text', nullable: true })
  employeeAddress: string;

  @Column({ name: 'date_of_birth', type: 'date', nullable: true })
  dateOfBirth: Date | null;

  @Column({
    name: 'emergency_contact_name',
    type: 'varchar',
    length: 191,
    nullable: true,
  })
  emergencyContactName: string;
  @Column({
    name: 'district',
    type: 'varchar',
    length: 150,
    nullable: true,
  })
  district: string;

  @Column({
    name: 'region',
    type: 'varchar',
    length: 150,
    nullable: true,
  })
  region: string;

  @Column({
    name: 'address',
    type: 'text',
    nullable: true,
  })
  address: string;

  @Column({
    name: 'inbound_call_limit',
    type: 'int',
    nullable: true,
    default: 0,
  })
  inboundCallLimit: number;

  @Column({
    name: 'outbound_call_limit',
    type: 'int',
    nullable: true,
    default: 0,
  })
  outboundCallLimit: number;

  @Column({
    name: 'emergency_contact_number',
    type: 'varchar',
    length: 191,
    nullable: true,
  })
  emergencyContactNumber: string;

  @Column({ nullable: true })
  gender: string;
  @Column({
    name: 'officer_type',
    type: 'varchar',
    length: 191,
    nullable: true,
  })
  officerType: string;

  @Column({ nullable: true })
  designation: string;

  @Column({
    name: 'legal_code',
    type: 'varchar',
    length: 191,
    nullable: true,
  })
  legalCode: string;

  @Column({
    name: 'access_level',
    type: 'varchar',
    length: 191,
    nullable: true,
  })
  accessLevel: string;

  @Column({ name: 'department_id', type: 'int', nullable: true })
  departmentId: number;

  // @ManyToOne(() => Department, { nullable: true, onDelete: 'SET NULL' })
  // @JoinColumn({ name: 'department_id' })
  department: Department | null;

  @Column({ name: 'kpi_0_30', type: 'int', default: 0 })
  kpi_0_30: number;

  @Column({ name: 'kpi_31_60', type: 'int', default: 0 })
  kpi_31_60: number;

  @Column({ name: 'kpi_61_90', type: 'int', default: 0 })
  kpi_61_90: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt: Date;

  @ManyToOne(() => Role, (role) => role.users)
  @JoinColumn({ name: 'role_id' })
  role: Role;

  @ManyToMany(() => Notification, (notification) => notification.users)
  notifications: Notification[];

  @ManyToMany(() => Campaign, (campaign) => campaign.users, {
    nullable: true,
  })
  campaigns: Campaign[];

  @ManyToOne(() => Branch, (branch) => branch.users)
  @JoinColumn({ name: 'branch_id' })
  branch?: Branch | null;

  @OneToMany(() => Client, (client) => client.user)
  clients: Client[];

  @ManyToOne(() => User, (user) => user.subordinates, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'manager_id' })
  manager: User | null;

  @OneToMany(() => User, (user) => user.manager, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  subordinates: User[];

  @OneToMany(() => Account, (account) => account.agent)
  accounts: Account[];

  @OneToMany(() => Note, (note) => note.user)
  notes: Note[];

  @OneToMany(() => CallRecord, (callRecords) => callRecords.agent)
  callRecords: CallRecord[];

  @OneToMany(() => PromisePayment, (promise) => promise.agent)
  promises: PromisePayment[];

  @OneToMany(
    () => FieldVisitReport,
    (fieldVisitReport) => fieldVisitReport.agent,
  )
  fieldVisitLogs: FieldVisitReport[];
}
