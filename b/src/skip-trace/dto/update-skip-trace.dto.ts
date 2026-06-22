import { PartialType } from '@nestjs/swagger';
import { CreateSkipTraceDto } from './create-skip-trace.dto';

export class UpdateSkipTraceDto extends PartialType(CreateSkipTraceDto) {}
