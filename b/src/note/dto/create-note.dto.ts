import {
  IsNotEmpty,
  IsString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsDateString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum NoteType {
  NOTE = 'note',
  ACTION = 'action',
  FOLLOW_UP = 'follow-up',
  PAYMENT = 'payment',
}

export enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

export class CreateNoteDto {
  @ApiProperty({
    example: 'Follow up with client',
    description: 'Title of the note',
  })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({
    example: 'Client requested a callback next Monday.',
    description: 'Detailed content of the note',
  })
  @IsNotEmpty()
  @IsString()
  content: string;

  @ApiProperty({
    enum: NoteType,
    example: NoteType.FOLLOW_UP,
    description: 'Type of the note',
  })
  @IsNotEmpty()
  @IsEnum(NoteType)
  type: NoteType;

  @ApiProperty({
    example: 5,
    description: 'ID of the user who created the note',
  })
  @IsNotEmpty()
  @IsNumber()
  createdBy: number;

  @ApiPropertyOptional({
    example: '2025-10-20T14:30:00Z',
    description: 'Date and time when the note was created (ISO 8601 format)',
    type: String,
    format: 'date-time',
  })
  @IsOptional()
  @IsDateString()
  createdAt?: string;

  @ApiPropertyOptional({
    enum: Priority,
    example: Priority.MEDIUM,
    description: 'Priority level of the note',
  })
  @IsOptional()
  @IsEnum(Priority)
  priority?: Priority;

  @ApiProperty({
    example: 123,
    description: 'ID of the related account',
  })
  @IsNotEmpty()
  @IsNumber()
  accountId: number;
}
