import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { PromisePaymentService } from './promise-payment.service';
import { CreatePromisePaymentDto } from './dto/create-promise-payment.dto';
import { UpdatePromisePaymentDto } from './dto/update-promise-payment.dto';

@Controller()
export class PromisePaymentController {
  constructor(private readonly service: PromisePaymentService) {}

  @Post()
  create(@Body() dto: CreatePromisePaymentDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePromisePaymentDto) {
    return this.service.update(+id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(+id);
  }
}
