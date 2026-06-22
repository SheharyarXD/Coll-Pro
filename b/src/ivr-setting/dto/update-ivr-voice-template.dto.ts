import { PartialType } from '@nestjs/mapped-types';
import { CreateIvrVoiceTemplateDto } from './create-ivr-voice-template.dto';

export class UpdateIvrVoiceTemplateDto extends PartialType(CreateIvrVoiceTemplateDto) {}

