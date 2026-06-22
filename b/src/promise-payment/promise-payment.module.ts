import { forwardRef, Module } from '@nestjs/common';
import { PromisePaymentService } from './promise-payment.service';
import { PromisePaymentController } from './promise-payment.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PromisePayment } from './entities/promise-payment.entity';
import { AccountModule } from '../account/account.module';
import { UserModule } from '../user/user.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { Account } from 'src/account/entities/account.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([PromisePayment,Account]),
    forwardRef(() => AccountModule),
    forwardRef(() => UserModule),
    PaymentMethodModule,
  ],
  controllers: [PromisePaymentController],
  providers: [PromisePaymentService],
  exports: [PromisePaymentService, TypeOrmModule],
})
export class PromisePaymentModule {}
