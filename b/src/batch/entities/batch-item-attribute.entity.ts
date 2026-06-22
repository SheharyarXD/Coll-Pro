import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { BatchItem } from './batch_item.entity';
import { JoinColumn } from 'typeorm';

@Entity('batch_item_attributes')
export class BatchItemAttribute {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  attribute_name: string;

  @Column()
  attribute_value: string;

  @ManyToOne(() => BatchItem, (item) => item.attributes, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'batch_item_id' })
  batchItem: BatchItem;
}
