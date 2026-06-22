import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
@Entity('business_settings')
export class BusinessSetting {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'varchar', length: 100, nullable: false, unique: true })
  name: string;
  @Column({ type: 'text', nullable: true })
  value: any;
}
