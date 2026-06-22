import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
    IsArray,
    IsDateString,
    IsInt,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
    Min,
} from 'class-validator';

export class CreateUserDto {
  @ApiProperty({
    example: 'admin123',
    description: 'Unique username used for login',
  })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiPropertyOptional({
    example: '+998901234567',
    description: 'Phone number of the user',
  })
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @ApiProperty({
    example: 'Ali Raza',
    description: 'Full name of the user',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'strongPassword@123',
    description: 'Password for the user account',
  })
  @IsString()
  @IsNotEmpty()
  password: string;

  @ApiPropertyOptional({
    example: 'active',
    description: 'Account status (e.g. active, inactive, suspended)',
  })
  @IsString()
  @IsOptional()
  status?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  district?: string;

  @IsOptional()
  @IsString()
  region?: string;

  @ApiPropertyOptional({
    example: 'https://example.com/avatar.jpg',
    description: 'Profile picture URL of the user',
  })
  @IsString()
  @IsOptional()
  avatar?: string;

  @ApiPropertyOptional({
    example: '101',
    description: 'Extension number for internal communication',
  })
  @IsString()
  @IsOptional()
  ext?: string;

  @ApiPropertyOptional({
    example: '2025-10-20T15:00:00Z',
    description: 'Last login timestamp (ISO 8601 format)',
  })
  @IsDateString()
  @IsOptional()
  lastLogin?: string;

  @ApiPropertyOptional({
    example: 'STF-001',
    description: 'Staff number or employee code',
  })
  @IsString()
  @IsOptional()
  staffNo?: string;

@IsOptional()
  @IsInt()
  @Min(0)
  inboundCallLimit?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  outboundCallLimit?: number;

  @ApiPropertyOptional({
    example: '35202-1234567-8',
    description: 'User’s identification card number',
  })
  @IsString()
  @IsOptional()
  icNumber?: string;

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

  @ApiPropertyOptional({
    example: 'Tashkent, Yunusabad, ...',
    description: "Employee's address",
  })
  @IsOptional()
  @IsString()
  employeeAddress?: string;

  @ApiPropertyOptional({
    example: '1990-05-15',
    description: 'User’s date of birth (YYYY-MM-DD)',
    format: 'date',
  })
  @IsDateString()
  @IsOptional()
  @Transform(
    ({ value }) => (value ? new Date(value).toISOString().split('T')[0] : null),
    { toClassOnly: true },
  )
  dateOfBirth?: Date | null;

  @ApiPropertyOptional({
    example: 1,
    description: 'Department ID',
  })
  @IsOptional()
  @Transform(({ value }) => (value === '' || value === null ? undefined : Number(value)))
  @IsNumber()
  departmentId?: number;

  @ApiPropertyOptional({
    example: 10,
    description: 'KPI target for 0-30 days',
  })
  @IsOptional()
  @IsNumber()
  kpi_0_30?: number;

  @IsOptional()
  @IsNumber()
  kpi_31_60?: number;

  @IsOptional()
  @IsNumber()
  kpi_61_90?: number;

  @ApiPropertyOptional({
    example: 'Ahmed Khan',
    description: 'Name of the emergency contact person',
  })
  @IsString()
  @IsOptional()
  emergencyContactName?: string;

  @ApiPropertyOptional({
    example: '+923001234567',
    description: 'Phone number of the emergency contact person',
  })
  @IsString()
  @IsOptional()
  emergencyContactNumber?: string;

  @ApiPropertyOptional({
    example: 'male',
    description: 'Gender of the user (e.g. male, female, other)',
  })
  @IsString()
  @IsOptional()
  gender?: string;

  @ApiPropertyOptional({
    example: 'Field Officer',
    description: 'Type of officer or employee category',
  })
  @IsString()
  @IsOptional()
  officerType?: string;

  @ApiPropertyOptional({
    example: 'Manager',
    description: 'Designation or job title of the user',
  })
  @IsString()
  @IsOptional()
  designation?: string;

  @ApiPropertyOptional({
    example: 'LC-2025',
    description: 'Legal or HR-specific code assigned to the user',
  })
  @IsString()
  @IsOptional()
  legalCode?: string;

  @ApiPropertyOptional({
    example: 'Level-3',
    description: 'Access level assigned to the user (e.g. Level-1, Level-2)',
  })
  @IsString()
  @IsOptional()
  accessLevel?: string;

  @ApiProperty({
    example: 2,
    description: 'ID of the role assigned to the user',
  })
  @IsInt()
  @IsNotEmpty()
  roleId: number;

  @ApiPropertyOptional({
    example: ['Client A', 'Client B'],
    description: 'List of clients assigned to the user',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  client?: string[] | null;

  @ApiPropertyOptional({
    example: [3, 5],
    description: 'IDs of managers assigned to the user',
    type: [Number],
  })
  @IsOptional()
  @IsArray()
  managerIds: number[] | null;

  @ApiPropertyOptional({
    example: [7, 9],
    description: 'IDs of subordinates assigned to the user',
    type: [Number],
  })
  @IsOptional()
  @IsArray()
  subordinateIds: number[] | null;

  @ApiPropertyOptional({
    example: 'BR-001',
    description: 'Branch ID where the user is assigned',
  })
  @IsOptional()
  @IsString()
  branchId?: string | null;
}
