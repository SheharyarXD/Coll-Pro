import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsInt,
} from 'class-validator';
import { Expose, Type } from 'class-transformer';

export class CreateIvrVoiceTemplateDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  content: string;

  @IsOptional()
  @IsInt()
  @Expose({ name: 'client_id' })
  clientId?: number;

  @IsOptional()
  @IsInt()
  @Expose({ name: 'type_of_user_id' })
  typeOfUserId?: number;

  @IsOptional()
  @Expose({ name: 'group_id' })
  groupId?: number;

  @IsBoolean()
  @Type(() => Boolean)
  requiresPtp?: boolean;
}

