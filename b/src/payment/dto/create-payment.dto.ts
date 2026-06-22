import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class CreatePaymentDto {
  @ApiProperty({
    example: 101,
    description: 'ID of the related account for the payment',
  })
  @IsNotEmpty()
  @IsNumber()
  accountId: number;

  @ApiProperty({
    example: 'John Doe',
    description: 'Name of the debtor making the payment',
  })
  @IsNotEmpty()
  @IsString()
  debtorName: string;

  @ApiProperty({
    example: 'CNTR-2025-1001',
    description: 'Contract or account number (mapped as accountNumber in response)',
  })
  @IsNotEmpty()
  @IsString()
  @Expose({ name: 'accountNumber' })
  contractNumber: string;

  @ApiProperty({
    example: '2025-10-20T14:30:00Z',
    description: 'Date and time of payment (ISO 8601 format)',
    format: 'date-time',
  })
  @IsNotEmpty()
  @IsString()
  paymentDate: string;

  @ApiProperty({
    example: 2500.75,
    description: 'Amount paid by the debtor',
  })
  @IsNotEmpty()
  @IsNumber()
  amount: number;

  @ApiProperty({
    example: 'Cash',
    description: 'Payment method (e.g. Cash, Bank Transfer, Card)',
  })
  @IsNotEmpty()
  @IsString()
  paymentMethod: string;

  @ApiProperty({
    example: 'Ali Raza',
    description: 'Name of the collector who received the payment',
  })
  @IsNotEmpty()
  @IsString()
  collectorName: string;

  @ApiProperty({
    example: 'Completed',
    description: 'Current status of the payment (e.g. Pending, Completed, Failed)',
  })
  @IsNotEmpty()
  @IsString()
  status: string;

  @ApiPropertyOptional({
    example: 'TXN-7859421',
    description: 'Transaction ID from the payment gateway (if applicable)',
  })
  @IsOptional()
  @IsString()
  transactionId?: string;

  @ApiPropertyOptional({
    example: 5000,
    description: 'Original total debt amount before payment',
  })
  @IsOptional()
  @IsNumber()
  originalDebtAmount?: number;

  @ApiPropertyOptional({
    example: 2500,
    description: 'Remaining debt amount after payment',
  })
  @IsOptional()
  @IsNumber()
  remainingDebtAmount?: number;

  @ApiPropertyOptional({
    example: '+923001234567',
    description: 'Phone number of the debtor',
  })
  @IsOptional()
  @IsString()
  debtorPhone?: string;

  @ApiPropertyOptional({
    example: 'john.doe@example.com',
    description: 'Email address of the debtor',
  })
  @IsOptional()
  @IsString()
  debtorEmail?: string;
}
