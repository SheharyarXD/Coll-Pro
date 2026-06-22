import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Account } from '../../account/entities/account.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'product_name', type: 'text', nullable: true })
  productName: string;

  @Column({ name: 'product_model', type: 'text', nullable: true })
  productModel: string;
  @Column({
    name: 'total_amount',
    type: 'decimal',
    precision: 15,
    scale: 2,
    nullable: true,
    default: 0,
  })
  totalAmount: number;

  @Column({
    name: 'total_debt',
    type: 'decimal',
    precision: 15,
    scale: 2,
    nullable: true,
    default: 0,
  })
  totalDebt: number;

  @Column({
    name: 'overdue_debt',
    type: 'decimal',
    precision: 15,
    scale: 2,
    nullable: true,
    default: 0,
  })
  overdueDebt: number;

  @Column({
    name: 'fees',
    type: 'decimal',
    precision: 15,
    scale: 2,
    nullable: true,
    default: 0,
  })
  fees: number;

  @Column({ name: 'account_id', nullable: true })
  accountId: number;
  @ManyToOne(() => Account, (account) => account.products, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'account_id' })
  account: Account;
}

