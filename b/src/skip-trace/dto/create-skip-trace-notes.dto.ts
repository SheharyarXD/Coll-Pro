import { PartialType } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateSkipTraceNotesDto {
  @IsNotEmpty()
  @IsNumber()
  skipTraceId: number;

  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNotEmpty()
  @IsString()
  content: string;

  @IsNotEmpty()
  @IsString()
  type: string;

  @IsNotEmpty()
  @IsString()
  priority: string;

  @IsNotEmpty()
  @IsNumber()
  @Expose({ name: 'createdBy' })
  createdById: number;
}

export class UpdateSkipTraceDto extends PartialType(CreateSkipTraceNotesDto) {}
