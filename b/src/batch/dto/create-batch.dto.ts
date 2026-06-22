import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateBatchDto {
  @IsString()
  @IsNotEmpty()
  name: string;
  @IsOptional()
  @IsNumber()
  clientId?: number;
  @IsString()
  description?: string | null;
  @IsString()
  type?: string | null;
  @IsNotEmpty()
  @IsString()
  file: string;
  @IsOptional()
  @IsString()
  failedFile?: string;
  @IsOptional()
  @IsString()
  errorFile?: string;
  @IsOptional()
  @IsString()
  errorMessage?: string;
  @IsOptional()
  @IsString()
  status?: string;
}
