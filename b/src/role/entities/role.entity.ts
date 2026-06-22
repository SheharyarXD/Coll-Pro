import { User } from 'src/user/entities/user.entity';
import {
  JoinTable,
  Column,
  Entity,
  ManyToMany,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  CreateDateColumn,
  BeforeInsert,
} from 'typeorm';
import { Permission } from '../../permission/entities/permission.entity';
import slugify from 'slugify';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string | undefined;

  @Column({ type: 'varchar', length: 255, unique: true })
  slug: string;
  @BeforeInsert()
  generateSlug() {
    if (this.name) {
      this.slug = slugify(this.name, { lower: true, strict: true });
    }
  }
  @Column({ type: 'int', nullable: true })
  level?: number;
  @Column({ type: 'varchar', length: 255, nullable: true })
  description?: string | undefined;
  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean | undefined;
  @Column({ name: 'is_default', type: 'boolean', default: false })
  isDefault: boolean | undefined;
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
  @OneToMany(() => User, (user) => user.role)
  users: User[];
  @ManyToMany(() => Permission, (permission) => permission.roles, {
    cascade: true,
  })
  @JoinTable({
    name: 'role_permissions', // pivot table name
    joinColumn: { name: 'role_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'permission_id', referencedColumnName: 'id' },
  })
  permissions: Permission[];
}
