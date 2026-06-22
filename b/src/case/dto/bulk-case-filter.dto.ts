import { Type } from 'class-transformer';
import {
    IsArray,
    IsEnum,
    IsNumber,
    IsOptional,
    IsString,
} from 'class-validator';
import { CasePriority } from '../enums/case-priority.enum';

export class BulkCaseFilterDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  statusId?: number;

  @IsOptional()
  @IsEnum(CasePriority)
  priority?: string;

  @IsOptional()
  @IsEnum([
    'pre_legal',
    'legal_notice',
    'legal_action',
    'judgment',
    'enforcement',
  ])
  collectionStage?: string;

  @IsOptional()
  @IsArray()
  @Type(() => Number)
  excludeIds?: number[];

  @IsOptional()
  @Type(() => Number)
  agentId?: number;

  @IsOptional()
  @Type(() => Number)
  limit?: number;
}
