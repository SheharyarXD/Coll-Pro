import { PartialType } from '@nestjs/mapped-types';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateCampaignDto } from './create-campaign.dto';

export class UpdateCampaignDto extends PartialType(CreateCampaignDto) {
	@ApiPropertyOptional({
		description: 'Campaign status (pending/active/paused/completed/stopped/ready)',
		example: 'completed',
	})
	@IsOptional()
	@IsString()
	status?: string;
}
