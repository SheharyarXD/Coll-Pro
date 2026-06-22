import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CrmmoduleService } from './crmmodule.service';
import { CreateCrmmoduleDto } from './dto/create-crmmodule.dto';
import { UpdateCrmmoduleDto } from './dto/update-crmmodule.dto';

@Controller()
export class CrmmoduleController {
  constructor(private readonly crmmoduleService: CrmmoduleService) {}

  @Post()
  create(@Body() createCrmmoduleDto: CreateCrmmoduleDto) {
    return this.crmmoduleService.create(createCrmmoduleDto);
  }

  @Get()
  findAll() {
    return this.crmmoduleService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.crmmoduleService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateCrmmoduleDto: UpdateCrmmoduleDto,
  ) {
    return this.crmmoduleService.update(+id, updateCrmmoduleDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.crmmoduleService.remove(+id);
  }
}
