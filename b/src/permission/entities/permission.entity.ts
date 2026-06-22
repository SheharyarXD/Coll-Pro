import { Column, Entity, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Role } from '../../role/entities/role.entity';

@Entity('permissions')
export class Permission {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string | undefined;
  @Column({ type: 'varchar', length: 255, unique: true })
  slug: string | undefined;
  @Column({ type: 'varchar', length: 255, nullable: true })
  description: string | undefined;
  @Column({ type: 'varchar', length: 255, nullable: true })
  module: string | undefined;
  @Column({ type: 'varchar', length: 255, nullable: true })
  category: string | undefined;
  @ManyToMany(() => Role, (role) => role.permissions)
  roles: Role[];
}
