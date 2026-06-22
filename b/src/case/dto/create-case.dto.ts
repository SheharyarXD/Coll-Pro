import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { CasePriority } from '../enums/case-priority.enum';
import { CollectionStage } from '../enums/collection-stage.enum';

export class CreateCaseDto {
  @IsNumber()
  originalAmount: number;

  @IsNumber()
  currentBalance: number;

  @IsNumber()
  daysPastDue: number;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  lastPaymentDate?: Date;

  @IsEnum(CollectionStage)
  @IsOptional()
  collectionStage?: CollectionStage;

  @IsEnum(CasePriority)
  @IsOptional()
  priority?: CasePriority;

  @IsNumber()
  @IsOptional()
  statusId?: number;

  @IsString()
  @IsOptional()
  nextAction?: string;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  nextActionDate?: Date;

  @IsNumber()
  @IsOptional()
  contactAttempts?: number;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  lastContactDate?: Date;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsNumber()
  accountId: number;

  @IsNumber()
  @IsOptional()
  agentId?: number;
}
