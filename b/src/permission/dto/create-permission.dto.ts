import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePermissionDto {
  @ApiProperty({
    example: 'View Dashboard',
    description: 'Name of the permission (human-readable)',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'view_dashboard',
    description: 'Slug for the permission (use underscores instead of spaces)',
  })
  @IsString()
  @IsNotEmpty()
  slug: string;

  @ApiProperty({
    example: 'Allows user to view the dashboard and related analytics',
    description: 'Detailed description of what the permission allows',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    example: 'Dashboard',
    description: 'Module or section of the system this permission belongs to',
  })
  @IsString()
  @IsNotEmpty()
  module: string;

  @ApiProperty({
    example: 'read',
    description:
      'Category of permission (one of: read, write, edit, delete, admin)',
    enum: ['read', 'write', 'edit', 'delete', 'admin'],
  })
  @IsString()
  @IsNotEmpty()
  category: string;
}
