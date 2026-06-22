import { Controller, Get, Post, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { CallGradingService } from './call-grading.service';
import { CreateCallGradingDto } from './dto/create-call-grading.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('call-grading')
export class CallGradingController {
  constructor(private readonly gradingService: CallGradingService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  // async create(@Body() createDto: CreateCallGradingDto)
  async create(@Body() createDto: CreateCallGradingDto,  @Request() req) {
    return await this.gradingService.create(createDto,req.user);
  }

  @Get()
  async findAll(@Query() query?: any) {
    return await this.gradingService.findAll(query);
  }

  @Get(':callRecordId')
  async findByCallRecord(@Param('callRecordId') callRecordId: number) {
    return await this.gradingService.findByCallRecordId(callRecordId);
  }
}
