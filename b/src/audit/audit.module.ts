import { Module, OnModuleInit } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { AuditSubscriber } from './audit.subscriber';
import { AuditLog } from './entities/audit-log.entity';
import { AuditLogService } from './audit-log.service';
import { AuditLogController } from './audit-log.controller';

@Module({
  imports: [TypeOrmModule.forFeature([AuditLog])],
  providers: [AuditSubscriber, AuditLogService],
  controllers: [AuditLogController], 
  exports: [TypeOrmModule, AuditLogService],
})
export class AuditModule implements OnModuleInit {
  constructor(
    private readonly dataSource: DataSource,
    private readonly subscriber: AuditSubscriber,
  ) {}

  onModuleInit() {
    const exists = this.dataSource.subscribers.some(
      (sub) => sub === this.subscriber,
    );
    if (!exists) {
      this.dataSource.subscribers.push(this.subscriber);
    }
  }
}
