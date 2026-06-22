import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsNotEmpty, IsNumber, IsString } from 'class-validator';

export enum TypeEnum {
  MOBILE = 'mobile',
  HOME = 'home',
  WORK = 'work',
  OTHER = 'other',
}

export class CreateContactNumberDto {
  @ApiProperty({
    description: 'Phone number associated with the account',
    example: '+923001234567',
  })
  @IsNotEmpty()
  @IsString()
  number: string;

  @ApiProperty({
    description: 'Type of contact number',
    enum: TypeEnum,
    example: TypeEnum.MOBILE,
  })
  @IsNotEmpty()
  @IsEnum(TypeEnum)
  type: TypeEnum;

  @ApiProperty({
    description: 'Indicates if this is the primary contact number',
    example: true,
  })
  @IsNotEmpty()
  @IsBoolean()
  isPrimary: boolean;

  @ApiProperty({
    description: 'Indicates if this contact number has been verified',
    example: false,
  })
  @IsNotEmpty()
  @IsBoolean()
  isVerified: boolean;

  @ApiProperty({
    description: 'Account ID to which this contact number belongs',
    example: 101,
  })
  @IsNotEmpty()
  @IsNumber()
  accountId: number;
}
