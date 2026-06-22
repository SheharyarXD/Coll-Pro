import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsDateString, IsOptional } from 'class-validator';

export class CreateCasePaymentDto {
  @ApiProperty({
    example: 1000,
    description: 'Payment amount',
  })
  @IsNumber()
  amount: number;

  @ApiProperty({
    example: 1,
    description: 'Payment method ID (FK from payment_methods table)',
  })
  @IsNumber()
  paymentMethodId: number;

  @ApiProperty({
    example: '2026-01-06',
    description: 'Payment date (YYYY-MM-DD)',
  })
  @IsDateString()
  paymentDate: string;

  @ApiPropertyOptional({
    example: 'TXN-TEST-001',
    description: 'Transaction reference ID (optional)',
  })
  @IsOptional()
  transactionId?: string;
}
