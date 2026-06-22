import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { IsArray, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class ExportAccountDto {
  @IsNotEmpty()
  @IsString()
  @Expose({ name: 'exportType' })
  @ApiProperty({ example: 'debtor', description: 'account records' })
  exportType: string;

  @IsNotEmpty()
  @IsString()
  @Expose({ name: 'exportFormat' })
  @ApiProperty({ example: 'xlsx', description: 'xlsx, csv, json, xml' })
  exportFormat: string;

  @IsOptional()
  @IsArray()
  @ApiProperty({ example: '[1,2,3]', description: 'client ids of array' })
  clients: string[] = [];

  @IsOptional()
  @IsString()
  @Expose({ name: 'toDate' })
  @ApiProperty({ example: '2026-01-21', description: 'To Date' })
  toDate: string = '';

  @IsOptional()
  @IsString()
  @Expose({ name: 'fromDate' })
  @ApiProperty({ example: '2026-01-21', description: 'From Date' })
  fromDate: string = '';
}
