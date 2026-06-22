import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { SmsConnectionService } from './sms-connection.service';
import { CreateSmsConnectionDto } from './dto/create-sms-connection.dto';

@Controller('sms-connection')
export class SmsConnectionController {
  constructor(
    private readonly smsService: SmsConnectionService,
  ) {}

  // ✅ Create new connection
  @Post()
  create(@Body() dto: CreateSmsConnectionDto) {
    return this.smsService.create(dto);
  }

  // ✅ Get all connections
  @Get()
  findAll() {
    return this.smsService.findAll();
  }

  // ✅ Get single connection
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.smsService.findOne(id);
  }

  // ✅ Test connection
  @Get(':id/test')
  test(@Param('id', ParseIntPipe) id: number) {
    return this.smsService.testConnection(id);
  }

  // ✅ Delete connection
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.smsService.remove(id);
  }
}
