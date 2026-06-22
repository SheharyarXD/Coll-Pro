import { OmitType, PartialType } from '@nestjs/mapped-types';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { CasePriority } from '../enums/case-priority.enum';
import { CollectionStage } from '../enums/collection-stage.enum';
import { CreateCaseDto } from './create-case.dto';

export class UpdateCaseDto extends PartialType(
  OmitType(CreateCaseDto, [] as const),
) {
  @IsOptional()
  @IsString()
  debtorName?: string;

  @IsOptional()
  @IsString()
  debtorPhone?: string;

  @IsOptional()
  @IsString()
  debtorEmail?: string;

  @IsOptional()
  @IsString()
  debtorAddress?: string;

  @IsOptional()
  @IsEnum(CollectionStage)
  collectionStage?: CollectionStage;

  @IsOptional()
  @IsEnum(CasePriority)
  priority?: CasePriority;

  @IsOptional()
  @IsNumber()
  statusId?: number;
}
