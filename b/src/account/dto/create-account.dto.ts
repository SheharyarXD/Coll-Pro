import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose, Transform, Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateAccountDto {
  @IsNotEmpty()
  @IsString()
  @Expose({ name: 'contractNo' })
  @ApiProperty({ example: '821234', description: 'enter contract no' })
  contractNumber: string;

  @IsNotEmpty()
  @IsString()
  @Expose({ name: 'cardNo' })
  @ApiProperty({ example: 'AB123234', description: 'enter passport no' })
  passportInfo: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ example: '36192425214556', description: 'enter pinfl no' })
  pinfl: string;

  @IsNotEmpty()
  @IsString()
  @Expose({ name: 'name' })
  @ApiProperty({ example: 'Sid Matt', description: 'enter full name' })
  fullName: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'xyz road, abc', description: 'Enter address' })
  address?: string;

  @IsNotEmpty()
  @IsNumber({}, { message: 'totalDebt must be a number' })
  @Expose({ name: 'debtAmount' })
  @Type(() => Number)
  @ApiProperty({ example: 1242, description: 'enter debt amount' })
  totalDebt: number;

  @IsOptional()
  @IsNumber()
  @ApiPropertyOptional({ example: 9, description: 'Enter risk score' })
  riskScore?: number;

  @IsOptional()
  @IsString()
  @Expose({ name: 'daysLate' })
  @Type(() => String)
  @ApiPropertyOptional({ example: 90, description: 'Enter Late Days' })
  daysOverdue?: string;

  @IsOptional()
  @IsString()
  @Expose({ name: 'paymentDueDate' })
  @ApiPropertyOptional({ example: "2025-10-20T14:30:00.000Z", description: 'Enter Payment Due Date' })
  nextPaymentDate?: string;

  @IsOptional()
  @IsNumber()
  @Expose({ name: 'paymentHistory' })
  @Type(() => Number)
  @ApiPropertyOptional({ example: 50, description: 'Enter Payment History' })
  lastPaymentAmount?: number;

  @IsNotEmpty()
  @IsString()
  @Expose({ name: 'phoneNumber' })
  @ApiProperty({ example: 9244554441574, description: 'enter phone number' })
  phone1: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: "sid@gmail.com", description: 'Enter email address' })
  email?: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ example: 'phone', description: 'phone | email | sms' })
  contactPreference: string;

  @IsNotEmpty()
  @IsString()
  @Expose({ name: 'reason' })
  @ApiPropertyOptional({ example: 'write reason here', description: 'enter account update reason' })
  updateReason?: string;

  @IsNotEmpty()
  @IsNumber()
  @ApiProperty({ example: 123, description: 'first create batch then use batch id' })
  batchNo: number;

  @IsNotEmpty()
  @IsString()
  @Expose({ name: 'client' })
  @ApiProperty({ example: "John", description: 'first create client then use client name here' })
  clientName: string;

  // assignedAgents: [],
  // assignedCollector: "",
}
