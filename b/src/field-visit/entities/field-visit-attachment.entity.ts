import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { FieldVisitTask } from './field-visit-task.entity';

@Entity('field_visit_attachments')
export class FieldVisitAttachment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'file_name', type: 'varchar', length: 255 })
  fileName: string;

  @Column({ name: 'original_name', type: 'varchar', length: 255 })
  originalName: string;

  @Column({ name: 'file_path', type: 'varchar', length: 500 })
  filePath: string;

  @Column({ name: 'file_type', type: 'varchar', length: 50 })
  fileType: string; // image, document, etc.

  @Column({ name: 'mime_type', type: 'varchar', length: 100 })
  mimeType: string; // image/jpeg, application/pdf, etc.

  @Column({ name: 'file_size', type: 'int' })
  fileSize: number; // in bytes

  @Column({
    name: 'attachment_type',
    type: 'enum',
    enum: ['photo', 'document', 'signature', 'receipt', 'other'],
    default: 'photo',
  })
  attachmentType: 'photo' | 'document' | 'signature' | 'receipt' | 'other';

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'gps_latitude', type: 'decimal', precision: 10, scale: 7, nullable: true })
  gpsLatitude: number;

  @Column({ name: 'gps_longitude', type: 'decimal', precision: 10, scale: 7, nullable: true })
  gpsLongitude: number;

  @ManyToOne(() => FieldVisitTask, (task) => task.attachments, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'task_id' })
  task: FieldVisitTask;

  @Column({ name: 'task_id' })
  taskId: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'uploaded_by' })
  uploader: User;

  @Column({ name: 'uploaded_by', nullable: true })
  uploadedBy: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
