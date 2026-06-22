
import { IsString } from 'class-validator';

export class GetJobSheetDto {
  @IsString()
  caseId: string; 
}
