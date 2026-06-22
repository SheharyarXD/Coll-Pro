import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Campaign } from '../../campaign/entities/campaign.entity';

@Entity('ivr_voice_files')
export class IvrVoiceFile {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ name: 'file_name', type: 'varchar' })
  fileName: string;
  @Column({ name: 'name', type: 'varchar' })
  name: string;
  @Column({ name: 'duration', type: 'int', default: null })
  duration?: number;
  @Column({ name: 'file_type', type: 'varchar' })
  fileType: string;
  @Column({ name: 'file_size', type: 'int' })
  fileSize: number;
  @Column({
    name: 'upload_date',
    type: 'datetime',
    default: () => 'CURRENT_TIMESTAMP',
  })
  uploadDate: Date;
  @Column({ name: 'url', type: 'varchar' })
  url: string;
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => Campaign, (campaign) => campaign.voiceFile, {
    eager: false,
    cascade: false,
  })
  campaigns: Campaign[];
}
