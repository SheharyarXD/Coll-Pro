import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsNumber,
  IsDateString,
  IsEnum,
} from 'class-validator';
import { PromisePaymentStatus } from '../entities/promise-payment.entity';

export class CreatePromisePaymentDto {
  @ApiProperty({
    description: 'Unique ID of the account associated with the payment',
    example: 101,
  })
  @IsNotEmpty()
  accountId: number;

  @ApiProperty({
    description: 'Phone number associated with the promise payment',
    example: '+923001234567',
  })
  @IsNotEmpty()
  @IsString()
  phoneNumber: string;

  @ApiProperty({
    description: 'Amount promised to be paid',
    example: 2500,
  })
  @IsNotEmpty()
  @IsNumber()
  amount: number;

  @ApiProperty({
    description: 'Date when the payment is promised (YYYY-MM-DD format)',
    example: '2025-10-25',
  })
  @IsNotEmpty()
  @IsDateString()
  promiseDate: string;

  @ApiProperty({
    description: 'ID of the payment method used (e.g., 1 for Cash, 2 for Bank Transfer)',
    example: 2,
  })
  @IsNotEmpty()
  paymentMethodId: number;

  @ApiProperty({
    description: 'ID of the agent responsible for the promise payment',
    example: 45,
  })
  @IsNotEmpty()
  agentId: number;

  @ApiPropertyOptional({
    description: 'Additional remarks about the promise payment',
    example: 'Customer will pay after salary received',
  })
  @IsOptional()
  @IsString()
  remark?: string;

  @ApiPropertyOptional({
    description: 'Status of the promise payment',
    enum: PromisePaymentStatus,
    example: PromisePaymentStatus.PENDING,
  })
  @IsOptional()
  @IsEnum(PromisePaymentStatus)
  status?: PromisePaymentStatus;
}
