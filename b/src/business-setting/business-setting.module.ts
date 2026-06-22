import { Module } from '@nestjs/common';
import { BusinessSettingService } from './business-setting.service';
import { BusinessSettingController } from './business-setting.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BusinessSetting } from './entities/business-setting.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BusinessSetting])],
  controllers: [BusinessSettingController],
  providers: [BusinessSettingService],
  exports: [BusinessSettingService, TypeOrmModule],
})
export class BusinessSettingModule {}
