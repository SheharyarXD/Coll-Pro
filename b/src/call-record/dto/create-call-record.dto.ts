import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { CallStatus, CallType } from '../entities/call-record.entity';

export class CreateCallRecordDto {
  @ApiProperty({
    description: 'Phone number involved in the call',
    example: '+923001234567',
  })
  @IsString()
  @IsNotEmpty()
  phoneNumber: string;

  @ApiProperty({
    description: 'Type of the call (outbound or inbound)',
    enum: ['outbound', 'inbound'],
    example: 'outbound',
  })
  @IsIn(['outbound', 'inbound'])
  callType: CallType;

  @ApiProperty({
    description: 'Start time of the call in ISO format',
    example: '2025-10-20T14:30:00Z',
  })
  @IsDateString()
  startTime: string;

  @ApiProperty({
    description: 'End time of the call in ISO format',
    example: '2025-10-20T14:45:00Z',
  })
  @IsDateString()
  endTime: string;

  @ApiProperty({
    description: 'Duration of the call in seconds',
    example: 900,
  })
  @IsNumber()
  @Min(0)
  duration: number;

  @ApiProperty({
    description: 'Status of the call',
    enum: ['completed', 'missed', 'busy', 'no-answer', 'failed'],
    example: 'completed',
  })
  @IsIn(['completed', 'missed', 'busy', 'no-answer', 'failed'])
  status: CallStatus;

  @ApiProperty({
    description: 'Name of the person who initiated or received the call',
    example: 'John Doe',
  })
  @IsString()
  @IsNotEmpty()
  callerName: string;

  @ApiPropertyOptional({
    description: 'Additional remarks about the call',
    example: 'Customer requested a follow-up call next week.',
  })
  @IsOptional()
  @IsString()
  remark?: string;

  @ApiPropertyOptional({
    description: 'Disposition or outcome category of the call',
    example: 'Interested - Follow-up needed',
  })
  @IsOptional()
  @IsString()
  disposition?: string;

  @ApiProperty({
    description: 'Account object related to the call',
    example: { id: 101 },
  })
  @IsNotEmpty()
  @IsObject()
  account: { id: number };

  @ApiProperty({
    description: 'Agent object who handled the call',
    example: { id: 12 },
  })
  @IsNotEmpty()
  @IsObject()
  agent: { id: number };

  @ApiPropertyOptional({
    description: 'Campaign object related to the call (if any)',
    example: { id: 7 },
  })
  @IsOptional()
  @IsObject()
  campaign?: { id: number };

  @ApiPropertyOptional({
    description: 'accounts ids of array',
    example: ['1', '2', '3'],
  })
  @IsOptional()
  @IsArray()
  selectedAccounts?: string[];
}
