import { IsString } from 'class-validator';

export class CreateContractDocumentVersionDto {
  @IsString()
  contentHtml: string;
}
