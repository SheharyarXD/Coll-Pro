import { Type } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { CasePriority } from '../enums/case-priority.enum';

export class CaseQueryDto {
  @IsOptional()
  @Type(() => Number)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  limit?: number = 10;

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
  @IsString()
  sortBy?: string;

  @IsOptional()
  @IsString()
  sortOrder?: 'ASC' | 'DESC' = 'DESC';

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  agentId?: number;
}
