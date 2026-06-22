import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Expose } from 'class-transformer';

export class CreateClientDto {
  @ApiProperty({
    description: 'Name of the client',
    example: 'Tech Innovations Ltd.',
  })
  @IsNotEmpty()
  @IsString()
  @Expose({ name: 'clientName' })
  name: string;

  @ApiProperty({
    description: 'Unique client code',
    example: 'TIL001',
  })
  @IsNotEmpty()
  @IsString()
  @Expose({ name: 'clientCode' })
  code: string;

  @ApiProperty({
    description: 'Industry in which the client operates',
    example: 'Information Technology',
  })
  @IsNotEmpty()
  @IsString()
  @Expose({ name: 'clientIndustry' })
  industry: string;

  @ApiPropertyOptional({
    description: 'Contact person for the client',
    example: 'John Doe',
  })
  @IsOptional()
  @IsString()
  @Expose({ name: 'clientContactPerson' })
  contactPerson?: string;

  @ApiPropertyOptional({
    description: 'Contact email for the client',
    example: 'contact@techinnovations.com',
  })
  @IsOptional()
  @IsString()
  @Expose({ name: 'clientContactEmail' })
  contactEmail?: string;

  @ApiPropertyOptional({
    description: 'Contact phone number for the client',
    example: '+92 300 1234567',
  })
  @IsOptional()
  @IsString()
  @Expose({ name: 'clientContactPhone' })
  contactPhone?: string;

  @ApiPropertyOptional({
    description: 'Client active status (true for active, false for inactive)',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  @Expose({ name: 'clientActive' })
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Description about the client',
    example: 'Leading provider of AI-driven solutions.',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Address of the client',
    example: '123 Business Street',
  })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({
    description: 'City where the client is located',
    example: 'Lahore',
  })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({
    description: 'State or province of the client',
    example: 'Punjab',
  })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional({
    description: 'Zip or postal code of the client',
    example: '54000',
  })
  @IsOptional()
  @IsString()
  @Expose({ name: 'zipCode' })
  zip?: string;

  @ApiPropertyOptional({
    description: 'Country where the client is based',
    example: 'Pakistan',
  })
  @IsOptional()
  @IsString()
  country?: string;
}
