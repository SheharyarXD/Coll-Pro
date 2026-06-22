import { Module } from '@nestjs/common';
import { StatusService } from './status.service';
import { StatusController } from './status.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Status } from './entities/status.entity';
import { Crmmodule } from '../crmmodule/entities/crmmodule.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Status, Crmmodule])],
  controllers: [StatusController],
  providers: [StatusService],
  exports: [StatusService, TypeOrmModule],
})
export class StatusModule {}
