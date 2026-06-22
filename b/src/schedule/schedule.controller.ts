import { Controller, Get, Post, Body, Param, Patch, Delete } from '@nestjs/common';
import { ScheduleService } from './schedule.service';
import { CreateScheduleDto } from './dto/create-schedule.dto';
import { UpdateScheduleDto } from './dto/update-schedule.dto';

@Controller('schedules')
export class ScheduleController {
  constructor(private readonly service: ScheduleService) {}

  @Get()
  getAll() {
    return this.service.findAll();
  }

  @Get('department/:id')
  getByDepartment(@Param('id') id: number) {
    return this.service.findByDepartment(id);
  }

  @Get('user/:id')
  getByUser(@Param('id') id: number) {
    return this.service.findByUser(id);
  }

  @Post()
  create(@Body() dto: any) {
     console.log("Received DTO:", dto); 
    return this.service.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: number, @Body() dto: UpdateScheduleDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  delete(@Param('id') id: number) {
    return this.service.delete(id);
  }
}
