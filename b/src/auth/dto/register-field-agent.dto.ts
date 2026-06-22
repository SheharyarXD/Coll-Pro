import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class RegisterFieldAgentDto {
  @ApiProperty({
    example: 'Ali Raza',
    description: 'Full name of the user',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: '+998901234567',
    description: 'Phone number (used as login username)',
  })
  @IsString()
  @IsNotEmpty()
  phoneNumber: string;

  @ApiProperty({
    example: 'strongPassword@123',
    description: 'Password for the user account',
  })
  @IsString()
  @IsNotEmpty()
  password: string;

  @ApiProperty({
    example: 'strongPassword@123',
    description: 'Confirm password (must match password)',
  })
  @IsString()
  @IsNotEmpty()
  confirmPassword: string;

  @ApiPropertyOptional({
    example: '36192425214556',
    description: 'PINFL number',
  })
  @IsOptional()
  @IsString()
  pinfl?: string;

  @ApiPropertyOptional({
    example: 'AB1234567',
    description: 'Passport number',
  })
  @IsOptional()
  @IsString()
  passportNumber?: string;

  @ApiPropertyOptional({
    example: 'Tashkent, Yunusabad, ...',
    description: "Employee's address",
  })
  @IsOptional()
  @IsString()
  employeeAddress?: string;

  @ApiPropertyOptional({
    example: '2025-01-02',
    description: 'Passport issue date (YYYY-MM-DD)',
    format: 'date',
  })
  @IsOptional()
  @IsDateString()
  passportIssueDate?: string;

  @ApiPropertyOptional({
    example: 'Tashkent',
    description: 'Place of passport issue',
  })
  @IsOptional()
  @IsString()
  passportIssuePlace?: string;
}
