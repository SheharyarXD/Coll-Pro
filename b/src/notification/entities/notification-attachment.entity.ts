import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Notification } from './notification.entity';

@Entity()
export class NotificationAttachment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  type: string;

  @Column()
  size: number;

  @Column()
  url: string;

  @ManyToOne(() => Notification, (notif) => notif.attachments, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  notification: Notification;
}
