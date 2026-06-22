import { PartialType } from '@nestjs/mapped-types';
import { CreateBusinessSettingDto } from './create-business-setting.dto';

export class UpdateBusinessSettingDto extends PartialType(
  CreateBusinessSettingDto,
) {}
