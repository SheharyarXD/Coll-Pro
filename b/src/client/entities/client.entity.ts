import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne, OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Account } from '../../account/entities/account.entity';

@Entity('clients')
export class Client {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'varchar', length: 100 })
  name: string;
  @Column({ type: 'varchar', length: 150, unique: true })
  code: string;
  @Column({ type: 'varchar', length: 100 })
  industry: string;
  @Column({ name: 'contact_person', type: 'varchar', length: 100 })
  contactPerson: string;
  @Column({ name: 'contact_email', type: 'varchar', length: 150 })
  contactEmail: string;
  @Column({ name: 'contact_phone', type: 'varchar', length: 20 })
  contactPhone: string;
  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;
  @Column({ type: 'text', nullable: true })
  description: string;
  @Column({ type: 'varchar', length: 200, nullable: true })
  address: string;
  @Column({ type: 'varchar', length: 100, nullable: true })
  city: string;
  @Column({ type: 'varchar', length: 100, nullable: true })
  state: string;
  @Column({ type: 'varchar', length: 20, nullable: true })
  zip: string;
  @Column({ type: 'varchar', length: 100, nullable: true })
  country: string;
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

  @ManyToOne(() => User, (user) => user.clients, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @OneToMany(() => Account, (account) => account.client, { cascade: false, eager: false, onDelete: 'CASCADE' })
  accounts: Account[];
}
