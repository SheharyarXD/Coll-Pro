import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsOptional,
  IsNotEmpty,
  IsDateString,
} from 'class-validator';

export class CreateIvrVoiceFileDto {
  @ApiProperty({
    description: 'Name of the IVR setting or audio file',
    example: 'Main Greeting',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Uploaded file name',
    example: 'main_greeting.wav',
  })
  @IsString()
  @IsNotEmpty()
  fileName: string;

  @ApiProperty({
    description: 'File size in bytes',
    example: 245000,
  })
  // @IsNumber()
  fileSize: number;

  @ApiProperty({
    description: 'Upload date in ISO format',
    example: '2025-12-04T10:30:00Z',
  })
  @IsDateString()
  uploadDate: string;

  @ApiPropertyOptional({
    description: 'Duration of the audio file in seconds',
    example: 12,
  })
  @IsOptional()
  // @IsNumber()
  duration?: number;

  @ApiProperty({
    description: 'MIME type or audio format',
    example: 'audio/wav',
  })
  @IsString()
  @IsNotEmpty()
  fileType: string;

  @ApiPropertyOptional({
    description: 'Public URL where the file can be accessed',
    example: 'https://example.com/uploads/main_greeting.wav',
  })
  @IsOptional()
  @IsString()
  url?: string;
}
