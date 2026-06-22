import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateBranchDto {
  @ApiProperty({
    description: 'Name of the branch',
    example: 'Main Branch',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Unique branch code',
    example: 'BR001',
  })
  @IsNotEmpty()
  @IsString()
  code: string;

  @ApiPropertyOptional({
    description: 'Full address of the branch',
    example: '123 Main Street, Sector F-10',
  })
  @IsOptional()
  @IsString()
  address: string;

  @ApiPropertyOptional({
    description: 'City where the branch is located',
    example: 'Islamabad',
  })
  @IsOptional()
  @IsString()
  city: string;

  @ApiPropertyOptional({
    description: 'State or province of the branch location',
    example: 'Punjab',
  })
  @IsOptional()
  @IsString()
  state: string;

  @ApiPropertyOptional({
    description: 'Postal or ZIP code of the branch location',
    example: '44000',
  })
  @IsOptional()
  @IsString()
  zipCode: string;

  @ApiPropertyOptional({
    description: 'Country of the branch',
    example: 'Pakistan',
  })
  @IsOptional()
  @IsString()
  country: string;

  @ApiPropertyOptional({
    description: 'Contact phone number of the branch',
    example: '+92-300-1234567',
  })
  @IsOptional()
  @IsString()
  phone: string;

  @ApiPropertyOptional({
    description: 'Official email address of the branch',
    example: 'branch@company.com',
  })
  @IsOptional()
  @IsString()
  email: string;

  @ApiPropertyOptional({
    description: 'Name of the branch manager',
    example: 'Husnain Javed',
  })
  @IsOptional()
  @IsString()
  manager: string;

  @ApiPropertyOptional({
    description: 'Timezone of the branch location',
    example: 'Asia/Karachi',
  })
  @IsOptional()
  @IsString()
  timezone: string;

  @ApiPropertyOptional({
    description: 'Status indicating whether the branch is active',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive: boolean;

  @ApiPropertyOptional({
    description: 'Indicates whether this branch is the default one',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  isDefault: boolean;

  @ApiPropertyOptional({
    description: 'Additional notes or details about the branch',
    example: 'This branch serves as the head office for the northern region.',
  })
  @IsOptional()
  @IsString()
  description?: string;
}
