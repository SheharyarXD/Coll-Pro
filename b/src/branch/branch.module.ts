import { Module } from '@nestjs/common';
import { BranchService } from './branch.service';
import { BranchController } from './branch.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Branch } from './entities/branch.entity';
import { BusinessSettingModule } from '../business-setting/business-setting.module';

@Module({
  imports: [TypeOrmModule.forFeature([Branch]), BusinessSettingModule],
  controllers: [BranchController],
  providers: [BranchService],
  exports: [BranchService, TypeOrmModule],
})
export class BranchModule {}
