import { PartialType } from '@nestjs/mapped-types';
import { CreateCallGradingDto } from './create-call-grading.dto';

export class UpdateCallGradingDto extends PartialType(CreateCallGradingDto) {}
