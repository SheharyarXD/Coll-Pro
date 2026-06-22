import { DynamicModule, forwardRef, Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';

import { QueueService } from './queue.service';
import { BatchProcessor, GatewayEventsProcessor } from './queue.processor';
import { redisConfig } from '../config/redis.config';
import { DatabaseConfig } from '../config/database.config';

// Modules
import { BatchModule } from '../batch/batch.module';
import { AccountModule } from '../account/account.module';
import { UserModule } from '../user/user.module';
import { ContactNumberModule } from '../contact-number/contact-number.module';
import { ClientModule } from '../client/client.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PromisePaymentModule } from '../promise-payment/promise-payment.module';
import { PaymentModule } from '../payment/payment.module';
import { FileModule } from '../file/file.module';

// Services
import { LocaleService } from '../../locale.service';
import { FileService } from '../file/file.service';
import { GatewayModule } from '../gateway.module';
import { ProductsModule } from '../products/products.module';

@Module({})
export class QueueModule {
  static register(
    options: { isWorker?: boolean } = { isWorker: false },
  ): DynamicModule {
    const { isWorker } = options;

    return {
      global: true,
      module: QueueModule,
      imports: [
        ConfigModule.forRoot({ envFilePath: '.env' }),
        ...(isWorker ? [TypeOrmModule.forRootAsync(DatabaseConfig)] : []),
        forwardRef(() => BatchModule),
        forwardRef(() => AccountModule),
        ContactNumberModule,
        ClientModule,
        PromisePaymentModule,
        PaymentMethodModule,
        PaymentModule,
        ProductsModule,
        FileModule,
        ...(isWorker ? [] : [GatewayModule, forwardRef(() => UserModule)]),
        BullModule.forRootAsync(redisConfig),
        BullModule.registerQueue(
          { name: 'importBatchJob' },
          // { name: 'email-queue' },
          // { name: 'notification-queue' },
          // { name: 'data-processing-queue' },
          { name: 'gateway-events-queue' }, // 👈 NEW
        ),
      ],

      providers: [
        QueueService,
        LocaleService,
        FileService,
        ...(isWorker ? [BatchProcessor] : [GatewayEventsProcessor]),
      ],
      exports: [QueueService],
    };
  }
}
