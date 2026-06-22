import { PartialType } from '@nestjs/swagger';
import { CreateIvrVoiceFileDto } from './create-ivr-voice-file.dto';

export class UpdateIvrVoiceFileDto extends PartialType(CreateIvrVoiceFileDto) {}
