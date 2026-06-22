import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { User } from '../../user/entities/user.entity';

@Entity('branches')
export class Branch {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'varchar', length: 255 })
  name: string;
  @Column({ type: 'varchar', length: 100, unique: true })
  code: string;
  @Column({ type: 'text', nullable: true })
  address: string;
  @Column({ type: 'varchar', length: 100, nullable: true })
  city: string;
  @Column({ type: 'varchar', length: 100, nullable: true })
  state: string;
  @Column({ name: 'zip_code', type: 'varchar', length: 20, nullable: true })
  zipCode: string;
  @Column({ type: 'varchar', length: 100, nullable: true })
  country: string;
  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string;
  @Column({ type: 'varchar', length: 100, nullable: true })
  email: string;
  @Column({ type: 'varchar', length: 100, nullable: true })
  manager: string;
  @Column({ type: 'varchar', length: 100, nullable: true })
  timezone: string;
  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;
  @Column({ name: 'is_default', type: 'boolean', default: false })
  isDefault: boolean;
  @Column({ type: 'text', nullable: true })
  description?: string;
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

  @OneToMany(() => User, (user) => user.branch)
  users: User[];
}
