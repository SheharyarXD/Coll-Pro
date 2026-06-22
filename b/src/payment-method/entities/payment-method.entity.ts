import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { PromisePayment } from '../../promise-payment/entities/promise-payment.entity';

@Entity('payment_methods')
export class PaymentMethod {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    name: string;

    @OneToMany(() => PromisePayment, (promise) => promise.paymentMethod)
    promises: PromisePayment[];
}

