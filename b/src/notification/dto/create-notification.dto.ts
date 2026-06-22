import {
  IsEnum,
  IsOptional,
  IsString,
  IsBoolean,
  IsArray,
  ValidateNested,
  IsNumber,
} from 'class-validator';
import { Type } from 'class-transformer';

class AttachmentDto {
  @IsString()
  name: string;

  @IsString()
  type: string;

  @IsNumber()
  size: number;

  @IsString()
  url: string;
}

export class CreateNotificationDto {
  @IsEnum(['inbound', 'outbound'])
  type: 'inbound' | 'outbound';

  @IsString()
  sender: string;

  @IsOptional()
  @IsString()
  recipient?: string;

  @IsString()
  title: string;

  @IsString()
  content: string;

  @IsOptional()
  @IsEnum(['read', 'unread'])
  status?: 'read' | 'unread';

  @IsOptional()
  @IsEnum(['low', 'medium', 'high', 'urgent'])
  priority?: 'low' | 'medium' | 'high' | 'urgent';

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsBoolean()
  archived?: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttachmentDto)
  attachments?: AttachmentDto[];

   //  Added fields
  @IsOptional()
  @IsString()
  userId?: string;
  @IsOptional()
  @IsString()
  caller?: string;

}
