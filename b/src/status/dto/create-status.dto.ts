import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsArray,
  IsInt,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class CreateStatusDto {
  @ApiProperty({
    example: 'ACTIVE',
    description: 'Unique status code (e.g. ACTIVE, INACTIVE, PENDING)',
  })
  @IsNotEmpty()
  @IsString()
  code: string;

  @ApiPropertyOptional({
    example: 'Indicates that the record is active and currently in use',
    description: 'Optional detailed description of the status',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    example: 'system',
    description:
      'Optional flag to categorize the status (e.g. system, user-defined)',
  })
  @IsOptional()
  @IsString()
  flag?: string;

  @ApiPropertyOptional({
    example: '#4CAF50',
    description:
      'Optional color code representing the status (mapped as colorStatus in API response)',
  })
  @IsOptional()
  @IsString()
  @Expose({ name: 'colorStatus' })
  color?: string;

  @ApiPropertyOptional({
    example: [1, 2],
    description: 'Array of module IDs to assign this status to',
    type: [Number],
  })
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  moduleIds?: number[];
}
