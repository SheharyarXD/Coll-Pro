import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose, Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { Optional } from '@nestjs/common';
import { CampaignItems } from '../entities/campaign-items.entity';
import { PriorityEnum } from '../../Enums/PriorityEnum';
import { CampaignTypeEnum } from '../../Enums/CampaignTypeEnum';

export class CreateCampaignDto {
  @ApiProperty({
    description: 'Name of the campaign',
    example: 'Loan Recovery Campaign - October',
  })
  @IsNotEmpty()
  @IsString()
  @Expose({ name: 'campaignName' })
  name: string;

  @ApiProperty({
    description: 'Type of campaign (manual, auto, predictive, etc.)',
    enum: CampaignTypeEnum,
    example: CampaignTypeEnum.predictive_dialer,
  })
  @IsNotEmpty()
  @IsEnum(CampaignTypeEnum)
  @Expose({ name: 'campaignType' })
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      const key = value.toLowerCase() as Lowercase<
        keyof typeof CampaignTypeEnum
      >;
      return CampaignTypeEnum[key] || value;
    }
    return value;
  })
  type: number;

  @ApiProperty({
    description: 'Dial ratio for the campaign (number of calls per agent)',
    example: 1.5,
  })
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Expose({ name: 'dialRatio' })
  ratio: number;

  @ApiProperty({
    description: 'Priority level of the campaign',
    enum: PriorityEnum,
    example: PriorityEnum.high,
  })
  @IsNotEmpty()
  @IsEnum(PriorityEnum)
  @Expose({ name: 'campaignPriority' })
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      const key = value.toLowerCase() as Lowercase<keyof typeof PriorityEnum>;
      return PriorityEnum[key];
    }
    return value;
  })
  priority: PriorityEnum;

  @ApiProperty({
    description: 'Maximum number of concurrent calls allowed',
    example: 20,
  })
  @IsNotEmpty()
  @Type(() => Number)
  @Expose({ name: 'maxConcurrentCalls' })
  maxCall: number;

  @ApiProperty({
    description: 'List of campaign items (records or leads)',
    type: [CampaignItems],
    example: [
      { id: 1, phoneNumber: '+923001234567', name: 'Ali Khan' },
      { id: 2, phoneNumber: '+923008765432', name: 'Sara Malik' },
    ],
  })
  @IsNotEmpty()
  @IsArray()
  @Expose({ name: 'fetchedResults' })
  items: CampaignItems[];

  @ApiProperty({
    description: 'Whether the campaign is scheduled to run later',
    example: true,
  })
  @IsNotEmpty()
  @Type(() => Boolean)
  @IsBoolean()
  @Expose({ name: 'scheduleCampaign' })
  isSchedule: boolean;

  @ApiPropertyOptional({
    description: 'Scheduled start time of the campaign (if applicable)',
    example: '2025-10-21T14:00:00Z',
  })
  @Optional()
  @IsString()
  @Expose({ name: 'scheduleTime' })
  scheduleTime: string;

  @ApiProperty({
    description: 'List of assigned collector (user) IDs',
    example: [5, 8, 12],
  })
  @IsNotEmpty()
  @IsArray()
  @Expose({ name: 'assignedCollectors' })
  users: [];

  @ApiProperty({
    description: 'Assignment strategy for distributing records to collectors',
    example: 'round-robin',
  })
  @IsNotEmpty()
  @IsString()
  @Expose({ name: 'assignmentStrategy' })
  strategy: string;

  @ApiProperty({
    description: 'Maximum number of records assigned per collector',
    example: 100,
  })
  @IsNotEmpty()
  @Type(() => Number)
  @Expose({ name: 'maxRecordsPerCollector' })
  callPerAgent: number;

  @IsOptional()
  @Type(() => Number)
  voiceFileId?: number;

  @IsOptional()
  @IsArray()
  accountStatus?: number[];

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  campaignRange?: number;

  @IsOptional()
  @IsArray()
  client?: string[];

  @IsOptional()
  @IsString()
  dateFilterType?: string;

  @IsOptional()
  @IsString()
  to?: string;

  @IsOptional()
  @IsString()
  from?: string;

  @IsOptional()
  @IsBoolean()
  isCampaign?: boolean = false;

  @IsOptional()
  @IsArray()
  campaigns?: string[];
}
