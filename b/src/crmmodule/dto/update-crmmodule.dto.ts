import { PartialType } from '@nestjs/swagger';
import { CreateCrmmoduleDto } from './create-crmmodule.dto';

export class UpdateCrmmoduleDto extends PartialType(CreateCrmmoduleDto) {}
