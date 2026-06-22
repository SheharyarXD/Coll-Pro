import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsString, IsNumber, IsOptional } from 'class-validator';

export class CreateIvrSettingDto {
  @ApiProperty({ example: 1 })
  @IsNumber()
  @IsOptional()
  id?: number;

  @ApiProperty({ example: true })
  @IsBoolean()
  enabled: boolean;

  @ApiProperty({ example: '' })
  @IsString()
  mainGreeting: string;

  @ApiProperty({ example: '' })
  @IsString()
  welcomeMessage: string;

  @ApiProperty({
    example:
      'Please make a selection or stay on the line to speak with an agent.',
  })
  @IsString()
  timeoutMessage: string;

  @ApiProperty({
    example: 'Invalid selection. Please try again.',
  })
  @IsString()
  invalidInputMessage: string;

  @ApiProperty({ example: 3 })
  @IsNumber()
  maxRetries: number;

  @ApiProperty({ example: 5 })
  @IsNumber()
  inputTimeout: number;

  @ApiProperty({ example: 3 })
  @IsNumber()
  interDigitTimeout: number;

  @ApiProperty({ example: false })
  @IsBoolean()
  enableSpeechRecognition: boolean;

  @ApiProperty({ example: 'transfer' })
  @IsString()
  defaultAction: string;

  @ApiProperty({ example: 'operator' })
  @IsString()
  defaultTarget: string;

  @ApiProperty({ example: false })
  @IsBoolean()
  businessHoursEnabled: boolean;

  @ApiProperty({ example: '09:00' })
  @IsString()
  businessHoursStart: string;

  @ApiProperty({ example: '17:00' })
  @IsString()
  businessHoursEnd: string;

  @ApiProperty({
    example: 'We are currently closed. Please call back during business hours.',
  })
  @IsString()
  afterHoursMessage: string;

  @ApiProperty({ example: 'voicemail' })
  @IsString()
  afterHoursAction: string;
}
