import { IsArray, IsDateString, IsEmail, IsOptional } from 'class-validator';

export enum ShareType {
  PUBLIC = 'public',
  PRIVATE = 'private',
}

export class CreatePublicShareDto {
  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}

export class CreatePrivateShareDto {
  @IsArray()
  @IsEmail({}, { each: true })
  allowedEmails: string[];

  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}

export class ShareResponseDto {
  id: number;
  shareToken: string;
  shareType: ShareType;
  shareUrl: string;
  allowedEmails?: string[];
  expiresAt?: Date;
  createdAt: Date;
}
