import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateBusinessSettingDto {
  @ApiProperty({
    description: 'The name of the business setting',
    example: 'default_currency',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'The value associated with the business setting (can be string, number, boolean, etc.)',
    example: 'PKR',
    type: 'string',
  })
  @IsNotEmpty()
  value: any;
}
