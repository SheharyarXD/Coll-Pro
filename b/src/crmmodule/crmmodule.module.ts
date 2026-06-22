import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CrmmoduleController } from './crmmodule.controller';
import { CrmmoduleService } from './crmmodule.service';
import { Crmmodule } from './entities/crmmodule.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Crmmodule])],
  controllers: [CrmmoduleController],
  providers: [CrmmoduleService],
  exports: [TypeOrmModule],
})
export class CrmmoduleModule {}
