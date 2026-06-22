import { IsArray, IsInt, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateContractDocumentDto {
  @IsString()
  @MaxLength(255)
  title: string;

  @IsString()
  @MaxLength(255)
  originalFileName: string;

  @IsString()
  @MaxLength(10)
  fileExt: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  mimeType?: string;

  @IsOptional()
  @IsInt()
  fileSize?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  storageUrl?: string;

  @IsString()
  contentHtml: string;

  @IsOptional()
  @IsArray()
  fieldAgentIds?: number[];
}
