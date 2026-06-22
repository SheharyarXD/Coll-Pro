import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class UpdateFieldAgentApprovalDto {
  @ApiProperty({
    example: true,
    description: 'Set to true to approve the field agent, false to reject the request',
  })
  @IsBoolean()
  approved: boolean;
}
