import { PartialType } from '@nestjs/mapped-types';
import { CreateRoleDto } from './create-role.dto';
import { IsArray, IsNotEmpty, IsNumber } from 'class-validator';

export class AssignPermissionDto extends PartialType(CreateRoleDto) {
  @IsArray()
  @IsNotEmpty({ each: true })
  @IsNumber({}, { each: true })
  permissionIds: number[];
}
