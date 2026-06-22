import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Patch,
} from '@nestjs/common';

import { ScriptService } from './script.service';
import { CreateScriptDto } from './dto/create-script.dto';
import { UpdateScriptDto } from './dto/update-script.dto';

@Controller('admin/scripts')
export class ScriptController {
  constructor(private service: ScriptService) {}

  @Post()
  create(@Body() dto: CreateScriptDto) {
    return this.service.create(dto, 'admin-id', 'org-id');
  }

  @Get()
  findAll(@Query() query) {
    return this.service.findAll(query, 'org-id');
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id, 'org-id');
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateScriptDto) {
    return this.service.update(id, dto, 'org-id');
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.service.delete(id, 'org-id');
  }

  @Patch(':id/toggle')
  toggle(@Param('id') id: string) {
    return this.service.toggle(id, 'org-id');
  }
}
