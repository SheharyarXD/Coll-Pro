import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { QueueModule } from './queue/queue.module';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(
    QueueModule.register({ isWorker: true }),
  );
  // await app.init();/**/
  const logger = new Logger('Worker');
  logger.log('🚀 Job Processor Worker started...');
}

bootstrap();
