// src/credentials/dto/use-api.dto.ts
import { IsString, IsNotEmpty, IsIn, IsOptional, IsInt, Min, Max, ArrayMinSize } from 'class-validator';

export class CreateCallDataItemDto {
  @IsString()
  @IsNotEmpty()
  phoneNumber: string; // we will convert to required format before sending

  @IsString()
  type: string;

  @IsOptional() genderVoice?: string;
  @IsOptional() language?: string;
  @IsOptional() rlClientName?: string;
  @IsOptional() rlClientSurname?: string;
  @IsOptional() rlDpd?: number;
  @IsOptional() rlPaymentDate?: string;
  @IsOptional() rlPaymentAmount?: string;
  @IsOptional() rlProlongation15?: string;
  @IsOptional() rlProlongation20?: string;
  @IsOptional() rlProlongation30?: string;
}

export class UseApiDto {
  @IsNotEmpty()
  @IsString()
  type: 'create' | 'delete' | 'delete_phone_number' | 'status' | 'details';

  @IsOptional()
  @ArrayMinSize(0)
  data?: any[];
}
