import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateFieldVisitTaskDto {
  @ApiProperty({ description: 'Associated case identifier' })
  @IsString()
  @IsNotEmpty()
  caseId: string;

  @ApiProperty({ description: 'Debtor full name' })
  @IsString()
  @IsNotEmpty()
  debtorName: string;

  @ApiPropertyOptional({ description: 'Primary debtor phone number' })
  @IsString()
  @IsOptional()
  debtorPhone?: string;

  @ApiPropertyOptional({ description: 'Debtor mailing address' })
  @IsString()
  @IsOptional()
  debtorAddress?: string;

  @ApiPropertyOptional({ description: 'Visit address override' })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiPropertyOptional({ description: 'Latitude for the visit location', type: Number })
  @IsNumber()
  @IsOptional()
  coordinatesLat?: number;

  @ApiPropertyOptional({ description: 'Longitude for the visit location', type: Number })
  @IsNumber()
  @IsOptional()
  coordinatesLng?: number;

  @ApiPropertyOptional({ description: 'Task priority', enum: ['low', 'medium', 'high', 'urgent'] })
  @IsEnum(['low', 'medium', 'high', 'urgent'])
  @IsOptional()
  priority?: 'low' | 'medium' | 'high' | 'urgent';

  @ApiProperty({ description: 'Scheduled visit date', example: '2025-01-31' })
  @IsDateString()
  @IsNotEmpty()
  scheduledDate: string;

  @ApiProperty({ description: 'Scheduled visit time', example: '14:00' })
  @IsString()
  @IsNotEmpty()
  scheduledTime: string;

  @ApiPropertyOptional({ description: 'Type of field visit', enum: ['collection', 'verification', 'legal_notice', 'asset_check', 'repossession', 'other'] })
  @IsEnum(['collection', 'verification', 'legal_notice', 'asset_check', 'repossession', 'other'])
  @IsOptional()
  visitType?: 'collection' | 'verification' | 'legal_notice' | 'asset_check' | 'repossession' | 'other';

  @ApiPropertyOptional({ description: 'Assigned agent record ID', type: Number })
  @IsNumber()
  @IsOptional()
  assignedAgentId?: number;

  @ApiPropertyOptional({ description: 'Assigned agent display name' })
  @IsString()
  @IsOptional()
  assignedAgent?: string;

  @ApiPropertyOptional({ description: 'Special visit instructions' })
  @IsString()
  @IsOptional()
  instructions?: string;

  @ApiPropertyOptional({ description: 'Amount expected to be collected', type: Number })
  @IsNumber()
  @IsOptional()
  expectedAmount?: number;

  @ApiPropertyOptional({ description: 'Estimated visit duration in minutes', type: Number })
  @IsNumber()
  @IsOptional()
  estimatedDuration?: number;

  @ApiPropertyOptional({ description: 'Internal notes' })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateFieldVisitTaskDto {
  @ApiPropertyOptional({ description: 'Updated debtor phone number' })
  @IsString()
  @IsOptional()
  debtorPhone?: string;

  @ApiPropertyOptional({ description: 'Updated visit address' })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiPropertyOptional({ description: 'Updated latitude', type: Number })
  @IsNumber()
  @IsOptional()
  coordinatesLat?: number;

  @ApiPropertyOptional({ description: 'Updated longitude', type: Number })
  @IsNumber()
  @IsOptional()
  coordinatesLng?: number;

  @ApiPropertyOptional({ description: 'Task priority', enum: ['low', 'medium', 'high', 'urgent'] })
  @IsEnum(['low', 'medium', 'high', 'urgent'])
  @IsOptional()
  priority?: 'low' | 'medium' | 'high' | 'urgent';

  @ApiPropertyOptional({ description: 'Task status', enum: ['pending', 'assigned', 'scheduled', 'in_progress', 'completed', 'cancelled'] })
  @IsEnum(['pending', 'assigned', 'scheduled', 'in_progress', 'completed', 'cancelled'])
  @IsOptional()
  status?: 'pending' | 'assigned' | 'scheduled' | 'in_progress' | 'completed' | 'cancelled';

  @ApiPropertyOptional({ description: 'Scheduled date override', example: '2025-02-01' })
  @IsDateString()
  @IsOptional()
  scheduledDate?: string;

  @ApiPropertyOptional({ description: 'Scheduled time override', example: '10:30' })
  @IsString()
  @IsOptional()
  scheduledTime?: string;

  @ApiPropertyOptional({ description: 'Visit type', enum: ['collection', 'verification', 'legal_notice', 'asset_check', 'repossession', 'other'] })
  @IsEnum(['collection', 'verification', 'legal_notice', 'asset_check', 'repossession', 'other'])
  @IsOptional()
  visitType?: 'collection' | 'verification' | 'legal_notice' | 'asset_check' | 'repossession' | 'other';

  @ApiPropertyOptional({ description: 'Reassigned agent ID', type: Number })
  @IsNumber()
  @IsOptional()
  assignedAgentId?: number;

  @ApiPropertyOptional({ description: 'Reassigned agent name' })
  @IsString()
  @IsOptional()
  assignedAgent?: string;

  @ApiPropertyOptional({ description: 'Updated instructions' })
  @IsString()
  @IsOptional()
  instructions?: string;

  @ApiPropertyOptional({ description: 'Updated expected amount', type: Number })
  @IsNumber()
  @IsOptional()
  expectedAmount?: number;

  @ApiPropertyOptional({ description: 'Actual amount collected', type: Number })
  @IsNumber()
  @IsOptional()
  actualAmountCollected?: number;

  @ApiPropertyOptional({ description: 'Updated duration estimate', type: Number })
  @IsNumber()
  @IsOptional()
  estimatedDuration?: number;

  @ApiPropertyOptional({ description: 'Visit outcome', enum: ['payment_collected', 'promise_to_pay', 'no_contact', 'refused', 'address_wrong', 'other'] })
  @IsEnum(['payment_collected', 'promise_to_pay', 'no_contact', 'refused', 'address_wrong', 'other'])
  @IsOptional()
  outcome?: 'payment_collected' | 'promise_to_pay' | 'no_contact' | 'refused' | 'address_wrong' | 'other';

  @ApiPropertyOptional({ description: 'Additional notes' })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class CreateFieldVisitReportDto {
  @ApiProperty({ description: 'Related task ID', type: Number })
  @IsNumber()
  @IsNotEmpty()
  taskId: number;

  @ApiProperty({ description: 'Reporting agent ID', type: Number })
  @IsNumber()
  @IsNotEmpty()
  agentId: number;

  @ApiProperty({ description: 'Visit outcome', enum: ['payment_collected', 'promise_to_pay', 'no_contact', 'refused', 'address_wrong', 'other'] })
  @IsEnum(['payment_collected', 'promise_to_pay', 'no_contact', 'refused', 'address_wrong', 'other'])
  @IsNotEmpty()
  outcome: 'payment_collected' | 'promise_to_pay' | 'no_contact' | 'refused' | 'address_wrong' | 'other';

  @ApiPropertyOptional({ description: 'Amount collected', type: Number })
  @IsNumber()
  @IsOptional()
  paymentCollected?: number;

  @ApiPropertyOptional({ description: 'Payment method used', enum: ['cash', 'card', 'transfer', 'cheque', 'other'] })
  @IsEnum(['cash', 'card', 'transfer', 'cheque', 'other'])
  @IsOptional()
  paymentMethod?: 'cash' | 'card' | 'transfer' | 'cheque' | 'other';

  @ApiPropertyOptional({ description: 'Receipt number reference' })
  @IsString()
  @IsOptional()
  receiptNumber?: string;

  @ApiPropertyOptional({ description: 'Whether the debtor was present' })
  @IsOptional()
  debtorPresent?: boolean;

  @ApiPropertyOptional({ description: 'Contact person name' })
  @IsString()
  @IsOptional()
  contactPerson?: string;

  @ApiPropertyOptional({ description: 'Relationship to debtor' })
  @IsString()
  @IsOptional()
  contactRelation?: string;

  @ApiPropertyOptional({ description: 'Observed debtor situation' })
  @IsString()
  @IsOptional()
  debtorSituation?: string;

  @ApiPropertyOptional({ description: 'Additional notes' })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiPropertyOptional({ description: 'Photo evidence URLs', type: [String], isArray: true })
  @IsOptional()
  photos?: string[];

  @ApiPropertyOptional({ description: 'Captured signature reference' })
  @IsString()
  @IsOptional()
  signature?: string;

  @ApiPropertyOptional({ description: 'Latitude of report capture', type: Number })
  @IsNumber()
  @IsOptional()
  locationLat?: number;

  @ApiPropertyOptional({ description: 'Longitude of report capture', type: Number })
  @IsNumber()
  @IsOptional()
  locationLng?: number;

  @ApiPropertyOptional({ description: 'GPS accuracy in meters', type: Number })
  @IsNumber()
  @IsOptional()
  locationAccuracy?: number;

  @ApiPropertyOptional({ description: 'Next recommended action' })
  @IsString()
  @IsOptional()
  nextAction?: string;

  @ApiPropertyOptional({ description: 'Proposed next visit date', example: '2025-02-15' })
  @IsDateString()
  @IsOptional()
  nextVisitDate?: string;
}

export class CreateFieldAgentDto {
  @ApiProperty({ description: 'Agent full name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Primary phone number' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiPropertyOptional({ description: 'Agent email address' })
  @IsString()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({ description: 'Linked user ID', type: Number })
  @IsNumber()
  @IsOptional()
  userId?: number;
}

export class UpdateFieldAgentDto {
  @ApiPropertyOptional({ description: 'Agent name update' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: 'Agent phone update' })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional({ description: 'Agent email update' })
  @IsString()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({ description: 'Operational status', enum: ['active', 'on_visit', 'break', 'offline'] })
  @IsEnum(['active', 'on_visit', 'break', 'offline'])
  @IsOptional()
  status?: 'active' | 'on_visit' | 'break' | 'offline';

  @ApiPropertyOptional({ description: 'Current latitude', type: Number })
  @IsNumber()
  @IsOptional()
  currentLocationLat?: number;

  @ApiPropertyOptional({ description: 'Current longitude', type: Number })
  @IsNumber()
  @IsOptional()
  currentLocationLng?: number;

  @ApiPropertyOptional({ description: 'Location accuracy', type: Number })
  @IsNumber()
  @IsOptional()
  locationAccuracy?: number;

  @ApiPropertyOptional({ description: 'Assigned device ID' })
  @IsString()
  @IsOptional()
  deviceId?: string;

  @ApiPropertyOptional({ description: 'Device battery percentage', type: Number })
  @IsNumber()
  @IsOptional()
  deviceBatteryLevel?: number;

  @ApiPropertyOptional({ description: 'Device network quality', enum: ['online', 'poor', 'offline'] })
  @IsEnum(['online', 'poor', 'offline'])
  @IsOptional()
  deviceNetworkStatus?: 'online' | 'poor' | 'offline';

  @ApiPropertyOptional({ description: 'Installed app version' })
  @IsString()
  @IsOptional()
  deviceAppVersion?: string;
}
