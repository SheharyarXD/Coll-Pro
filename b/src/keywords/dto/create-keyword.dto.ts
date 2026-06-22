import { IsString, IsOptional } from 'class-validator';

export class CreateKeywordDto {
  @IsString()
  keywordName: string;

  @IsOptional()
  @IsString()
  description?: string;
}
