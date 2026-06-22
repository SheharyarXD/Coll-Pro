import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateRoleDto {
  @ApiProperty({
    description: 'Name of the role (e.g., Admin, Manager, User)',
    example: 'Admin',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Short description of the role',
    example: 'Administrator with full access to all modules',
  })
  @IsString()
  @IsOptional()
  description: string;

  @ApiProperty({
    description: 'Role level number (higher means more privileges)',
    example: 1,
  })
  @IsNumber()
  level: number;

  @ApiProperty({
    description: 'Specifies if the role is active',
    example: true,
  })
  @IsBoolean()
  isActive: boolean;

  @ApiProperty({
    description: 'Specifies if the role is the default for new users',
    example: false,
  })
  @IsBoolean()
  isDefault: boolean;

  @ApiProperty({
    description: 'Array of permission IDs associated with the role',
    example: [1, 2, 3, 4],
    // type: [Number],
  })
  @IsArray()
  @IsNotEmpty()
  permissions: [];
}
