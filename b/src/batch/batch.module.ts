import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BatchController } from './batch.controller';
import { BatchService } from './batch.service';
import { Batch } from './entities/batch.entity';
import { BatchItem } from './entities/batch_item.entity';
import { FileModule } from '../file/file.module';
import { AccountModule } from '../account/account.module';
import { ClientModule } from '../client/client.module';
import { ContactNumberModule } from '../contact-number/contact-number.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentModule } from '../payment/payment.module';
import { PromisePaymentModule } from '../promise-payment/promise-payment.module';
import { StatusModule } from '../status/status.module';
import { QueueModule } from '../queue/queue.module';
import { UserModule } from '../user/user.module';
import { LocaleService } from '../../locale.service';
import { BatchItemAttribute } from './entities/batch-item-attribute.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Batch, BatchItem, BatchItemAttribute]),
    FileModule,
    forwardRef(() => AccountModule),
    ContactNumberModule,
    ClientModule,
    PaymentMethodModule,
    PaymentModule,
    PromisePaymentModule,
    StatusModule,
    forwardRef(() => QueueModule.register({ isWorker: false })),
    forwardRef(() => UserModule),
  ],
  controllers: [BatchController],
  providers: [BatchService, LocaleService],
  exports: [BatchService, TypeOrmModule],
})
export class BatchModule {}
