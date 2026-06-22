import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';

export class CreateSmsConnectionDto {
  @ApiProperty({
    description: 'Name of the SMS connection (e.g., My Twilio Connection)',
    example: 'Twilio Main Account',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'SMS provider name (e.g., Twilio, Nexmo, Plivo)',
    example: 'Twilio',
  })
  @IsString()
  @IsNotEmpty()
  provider: string;

  @ApiProperty({
    description: 'API endpoint for sending SMS messages',
    example: 'https://api.twilio.com/2010-04-01/Accounts/ACXXXX/Messages.json',
  })
  @IsString()
  @IsNotEmpty()
  endpoint: string;

  @ApiProperty({
    description: 'API key or token used for authentication',
    example: 'abc123xyz456',
  })
  @IsString()
  @IsNotEmpty()
  apiKey: string;

  @ApiPropertyOptional({
    description: 'API secret or secondary key (optional)',
    example: 's3cr3tKeyValue',
  })
  @IsString()
  @IsOptional()
  apiSecret?: string;

  @ApiPropertyOptional({
    description: 'Webhook URL to receive SMS delivery reports or callbacks',
    example: 'https://myapp.com/webhooks/sms-delivery',
  })
  @IsUrl()
  @IsOptional()
  webhookUrl?: string;
}
