import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { IvrMenu } from './ivr-menu.entity';
import { IvrVoiceFile } from './ivr-voice-file.entity';
@Entity('ivr_settings')
export class IvrSetting {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ name: 'is_enabled', type: 'boolean', default: true })
  enabled: boolean;
  @Column({ name: 'main_greeting', type: 'text', default: null })
  mainGreeting: string;
  @Column({ name: 'welcome_message', type: 'text', default: null })
  welcomeMessage: string;
  @Column({ name: 'timeout_message', type: 'text', default: null })
  timeoutMessage: string;
  @Column({ name: 'invalid_input_message', type: 'text', default: null })
  invalidInputMessage: string;
  @Column({ name: 'max_retries', type: 'int', default: 0 })
  maxRetries: number;
  @Column({ name: 'input_timeout', type: 'int', default: 0 })
  inputTimeout: number;
  @Column({ name: 'input_digit_timeout', type: 'int', default: 0 })
  interDigitTimeout: number;
  @Column({
    name: 'enable_speech_recognition',
    type: 'boolean',
    default: false,
  })
  enableSpeechRecognition: boolean;
  @Column({ name: 'default_action', type: 'varchar', default: 'transfer' })
  defaultAction: string;
  @Column({ name: 'default_target', type: 'varchar', default: 'operator' })
  defaultTarget: string;
  @Column({ name: 'business_hours_enabled', type: 'boolean', default: false })
  businessHoursEnabled: boolean;
  @Column({ name: 'business_hours_start', type: 'varchar', default: null })
  businessHoursStart: string;
  @Column({ name: 'business_hours_end', type: 'varchar', default: null })
  businessHoursEnd: string;
  @Column({ name: 'after_hours_message', type: 'varchar', default: null })
  afterHoursMessage: string;
  @Column({ name: 'after_hours_action', type: 'varchar', default: 'voicemail' })
  afterHoursAction: string;
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  menuOptions?: IvrMenu[];
  voiceLoggerFiles?: IvrVoiceFile[];
}
