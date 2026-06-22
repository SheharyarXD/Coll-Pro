import { IsOptional, IsString, IsNumber } from 'class-validator';

export class CreateBatchItemDto {
  @IsNumber()
  clientId: number;

  @IsOptional()
  @IsString()
  fullName?: string;

  @IsOptional()
  @IsString()
  dateOfBirth?: string;

  @IsOptional()
  @IsString()
  placeOfWork?: string;

  @IsOptional()
  @IsString()
  productName?: string;

  @IsOptional()
  @IsString()
  productModel?: string;

  @IsOptional()
  @IsString()
  phone1?: string;

  @IsOptional()
  @IsString()
  phone2?: string;

  @IsOptional()
  @IsString()
  additionalContacts?: string;

  @IsOptional()
  @IsString()
  additionalContactPhone?: string;

  @IsOptional()
  @IsString()
  passportInfo?: string;

  @IsOptional()
  @IsString()
  pinfl?: string;

  @IsOptional()
  @IsString()
  contractNumber?: string;

  @IsOptional()
  @IsString()
  contractDate?: string;

  @IsOptional()
  @IsString()
  totalDebt?: string;

  @IsOptional()
  @IsString()
  overdueDebt?: string;

  @IsOptional()
  @IsString()
  daysOverdue?: string;

  @IsOptional()
  @IsString()
  nextPaymentDate?: string;

  @IsOptional()
  @IsString()
  lastPaymentDate?: string;

  @IsOptional()
  @IsString()
  lastPaymentAmount?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  region?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  sourceOfDebt?: string;
}
