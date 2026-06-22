import { IsArray } from 'class-validator';

export class UpdateContractDocumentFieldAgentsDto {
  @IsArray()
  userIds: number[];
}
