import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('ivr_menus')
export class IvrMenu {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ name: 'key', type: 'varchar' })
  key: string;
  @Column({ name: 'description', type: 'text', default: null })
  description: string;
  @Column({ name: 'action', type: 'text', default: null })
  action: 'transfer' | 'voicemail' | 'queue' | 'hangup' | 'submenu';
  @Column({ name: 'target', type: 'text', default: null })
  target: string;
  @Column({ name: 'is_enabled', type: 'boolean', default: true })
  enabled: boolean;
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
