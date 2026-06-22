import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsNotEmpty, IsString } from 'class-validator';

export class CreateIvrMenuDto {
  @ApiProperty({
    description: 'DTMF key for this IVR option',
    example: '1',
  })
  @IsString()
  @IsNotEmpty()
  key: string;

  @ApiProperty({
    description: 'Description of the IVR menu option',
    example: 'Sales Department',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    description: 'Action to perform when the user selects this key',
    example: 'transfer',
    enum: ['transfer', 'voicemail', 'queue', 'hangup', 'submenu'],
  })
  @IsString()
  @IsIn(['transfer', 'voicemail', 'queue', 'hangup', 'submenu'])
  action: 'transfer' | 'voicemail' | 'queue' | 'hangup' | 'submenu';

  @ApiProperty({
    description:
      'Target for the selected action (extension, queue name, submenu ID, etc.)',
    example: '1001',
  })
  @IsString()
  @IsNotEmpty()
  target: string;

  @ApiProperty({
    description: 'Whether this IVR menu is active or disabled',
    example: true,
  })
  @IsBoolean()
  enabled: boolean;
}
