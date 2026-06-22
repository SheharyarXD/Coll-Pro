import { IsString, IsOptional } from 'class-validator';

export class CreateScriptDto {

@IsString()
title: string;

@IsString()
content: string;

@IsOptional()
@IsString()
category?: string;

}