import { Module } from '@nestjs/common';
import { IvrSettingService } from './ivr-setting.service';
import { IvrSettingController } from './ivr-setting.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IvrMenu } from './entities/ivr-menu.entity';
import { IvrVoiceFile } from './entities/ivr-voice-file.entity';
import { IvrSetting } from './entities/ivr-setting.entity';
import { IvrVoiceTemplate } from './entities/ivr-voice-template.entity';

@Module({
  imports: [TypeOrmModule.forFeature([IvrSetting, IvrMenu, IvrVoiceFile, IvrVoiceTemplate])],
  controllers: [IvrSettingController],
  providers: [IvrSettingService],
  exports: [IvrSettingService],
})
export class IvrSettingModule {}
