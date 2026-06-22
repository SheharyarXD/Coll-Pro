import { PartialType } from '@nestjs/swagger';
import { CreateIvrSettingDto } from './create-ivr-setting.dto';

export class UpdateIvrSettingDto extends PartialType(CreateIvrSettingDto) {}
