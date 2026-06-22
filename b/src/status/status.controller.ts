import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { StatusService } from './status.service';
import { CreateStatusDto } from './dto/create-status.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { StatusResource } from '../resources/status.resource';

@Controller()
export class StatusController {
  constructor(private readonly statusService: StatusService) {}

  @Post()
  async create(@Body() createStatusDto: CreateStatusDto) {
    const status = await this.statusService.create(createStatusDto);
    return StatusResource.toResponse(status);
  }

  @Get()
  async findAll() {
    const statuses = await this.statusService.findAll();
    return StatusResource.toCollection(statuses);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const status = await this.statusService.findOne(+id);
    return StatusResource.toResponse(status);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateStatusDto,
  ) {
    const updatedStatus = await this.statusService.update(+id, updateStatusDto);
    return StatusResource.toResponse({ ...updatedStatus, id: Number(id) });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.statusService.remove(+id);
  }
}
