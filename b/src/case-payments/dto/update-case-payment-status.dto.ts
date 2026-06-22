import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PaymentStatus } from '../entities/case-payment.entity';

export class UpdateCasePaymentStatusDto {
  @ApiProperty({
    enum: PaymentStatus,
    example: PaymentStatus.APPROVED,
    description: 'New payment status',
  })
  @IsEnum(PaymentStatus)
  status: PaymentStatus;

  @ApiPropertyOptional({
    example: 'Invalid transaction receipt',
    description: 'Reason for rejection (required only when status is REJECTED)',
  })
  @IsOptional()
  @IsString()
  rejectionReason?: string;
}
