import { IsNumber, IsOptional, IsObject, IsString } from 'class-validator';

export class CreateCallGradingDto {
  @IsNumber()
  callRecordId: number;

  @IsObject()
  criteria: {
    greetingsAndFarewells: number;
    ethicsAndListening: number;
    callStatus: number;
    debtNotification: number;
    argument: number;
    demands: number;
    resultsAndPaymentMethods: number;
  };

  @IsString()
  @IsOptional()
  recordingUrl?: string;

  @IsNumber()
  totalScore: number;

  @IsString()
  @IsOptional()
  result?: string;

  @IsString()
  @IsOptional()
  remark?: string;
}
