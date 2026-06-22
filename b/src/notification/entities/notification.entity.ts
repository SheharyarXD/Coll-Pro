import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { NotificationAttachment } from './notification-attachment.entity';
import { User } from 'src/user/entities/user.entity';

@Entity()
export class Notification {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'type' })
  type: 'inbound' | 'outbound';

  @CreateDateColumn({ name: 'date' })
  date: Date;

  @Column({ name: 'sender' })
  sender: string;

  @Column({ name: 'recipient', nullable: true })
  recipient: string;

  @Column({ name: 'title' })
  title: string;

  @Column({ name: 'content', type: 'text' })
  content: string;

  @Column({ name: 'caller', type: 'text' })
  caller: string;

  @Column({ name: 'status', default: 'unread' })
  status: 'read' | 'unread';

  @Column({ name: 'priority', default: 'medium' })
  priority: 'low' | 'medium' | 'high' | 'urgent';

  @Column({ name: 'category', nullable: true })
  category: string;

  @Column({ name: 'archived', default: false })
  archived: boolean;

  @Column({ name: 'cleared', default: false })
  cleared: boolean;

  // @Column({ name: 'user_id' })
  // userId: string;

  @ManyToMany(() => User, (user) => user.notifications, {
    cascade: true,
  })
  @JoinTable({
    name: 'notification_users',
    joinColumn: { name: 'notification_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'user_id', referencedColumnName: 'id' },
  })
  users: User[];
  @OneToMany(
    () => NotificationAttachment,
    (attachment) => attachment.notification,
    { cascade: true },
  )
  attachments: NotificationAttachment[];

  // Audit fields
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @Column({ name: 'created_by', nullable: true })
  createdBy: string;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'updated_by', nullable: true })
  updatedBy: string;
}
