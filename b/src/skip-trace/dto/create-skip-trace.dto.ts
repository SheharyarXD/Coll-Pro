import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateSkipTraceDto {
  @IsNotEmpty()
  @IsString()
  debtorName?: string;

  @IsNotEmpty()
  @IsString()
  originalPhone: string;

  @IsNotEmpty()
  @IsString()
  currentPhone?: string;

  @IsNotEmpty()
  @IsString()
  status: string;

  @IsOptional()
  @IsNumber()
  traceProgress?: number;

  @IsOptional()
  @IsString()
  traceStartTime?: string;

  @IsOptional()
  @IsNumber()
  attemptCount?: number;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsNotEmpty()
  @IsNumber()
  requestedById: number;

  @IsNotEmpty()
  @IsNumber()
  accountId: number;
}
