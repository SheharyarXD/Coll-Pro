import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { BatchItem } from './batch_item.entity';
import { Client } from '../../client/entities/client.entity';

@Entity('batches')
export class Batch {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ name: 'client_id', nullable: true })
  clientId: number;
  @Column({ type: 'varchar', length: 255 })
  name: string;
  @Column({ type: 'varchar', length: 255 })
  type: string;
  @Column({ type: 'varchar', length: 255, nullable: true })
  description: string | undefined;
  @Column({ type: 'text', nullable: true })
  file: string | undefined;
  @Column({ name: 'failed_file', type: 'text', nullable: true })
  failedFile: string | undefined;
  @Column({ name: 'error_file', type: 'text', nullable: true })
  errorFile: string | undefined;
  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage: string | undefined;
  @Column({ name: 'status', nullable: true, default: 'processing' })
  status: string;
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
  @OneToMany(() => BatchItem, (item) => item.batch)
  items: BatchItem[];
  @ManyToOne(() => Client)
  @JoinColumn({ name: 'client_id' })
  client: Client;
}
