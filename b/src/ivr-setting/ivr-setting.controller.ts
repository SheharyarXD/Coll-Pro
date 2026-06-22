import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFile,
  Res,
  UseGuards,
  Request,
} from '@nestjs/common';
import { IvrSettingService } from './ivr-setting.service';
import { CreateIvrSettingDto } from './dto/create-ivr-setting.dto';
import { UpdateIvrSettingDto } from './dto/update-ivr-setting.dto';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateIvrVoiceFileDto } from './dto/create-ivr-voice-file.dto';
import { CreateIvrMenuDto } from './dto/create-ivr-menu.dto';
import { UpdateIvrMenuDtoDto } from './dto/update-ivr-menu.dto';
import { CreateIvrVoiceTemplateDto } from './dto/create-ivr-voice-template.dto';
import { UpdateIvrVoiceTemplateDto } from './dto/update-ivr-voice-template.dto';
import * as path from 'node:path';
import * as fs from 'node:fs';
import { Response } from 'express';
import { IvrVoiceFile } from './entities/ivr-voice-file.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('ivr')
export class IvrSettingController {
  constructor(private readonly ivrSettingService: IvrSettingService) {}

  @Post('setting')
  create(@Body() createIvrSettingDto: CreateIvrSettingDto) {
    return this.ivrSettingService.create(createIvrSettingDto);
  }

  @Get('setting')
  findAll() {
    return this.ivrSettingService.findAll();
  }

  @Get('setting/:id')
  findOne(@Param('id') id: string) {
    return this.ivrSettingService.findOne(+id);
  }

  @Patch('setting/:id')
  update(
    @Param('id') id: string,
    @Body() updateIvrSettingDto: UpdateIvrSettingDto,
  ) {
    return this.ivrSettingService.update(+id, updateIvrSettingDto);
  }

  @Delete('setting/:id')
  remove(@Param('id') id: string) {
    return this.ivrSettingService.remove(+id);
  }
  @Post('menu')
  async createIvrMenu(@Body() createIvrMenuDto: CreateIvrMenuDto) {
    return await this.ivrSettingService.createIvrMenu(createIvrMenuDto);
  }
  @Patch('menu/:id')
  async updateIvrMenu(
    @Param('id') id: number,
    @Body() updateIvrMenuDtoDto: UpdateIvrMenuDtoDto,
  ) {
    return await this.ivrSettingService.updateIvrMenu(id, updateIvrMenuDtoDto);
  }
  @Delete('menu/:id')
  async deleteIvrMenu(@Param('id') id: number) {
    return await this.ivrSettingService.deleteIvrMenu(id);
  }
  @Get('file')
  async ivrVoiceFile() {
    return await this.ivrSettingService.ivrFiles();
  }
  @Post('file')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        name: { type: 'string', example: 'Main Greeting' },
        duration: { type: 'number', example: 12 },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadIvrFile(
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: CreateIvrVoiceFileDto,
  ) {
    return this.ivrSettingService.createIvrVoiceFile(dto, file);
  }
  @Delete('file/:id')
  async deleteIvrVoiceFile(@Param('id') id: number) {
    return await this.ivrSettingService.deleteIvrVoiceFile(id);
  }
  @Get('file/stream/:id')
  async streamFile(@Param('id') id: number, @Res() res: Response) {
    const file: IvrVoiceFile | null = await this.ivrSettingService.ivrFile(id);
    if (!file) {
      throw new Error('not found');
    }
    const filePath = path.join(__dirname, '..', '..', '..', file.url);
    const fileStream = fs.createReadStream(filePath);

    return fileStream.pipe(res);
  }

  // IVR Voice Template Endpoints
  @Get('voice-template')
  async getAllVoiceTemplates() {
    return await this.ivrSettingService.findAllIvrVoiceTemplates();
  }

  @Get('voice-template/:id')
  async getVoiceTemplate(@Param('id') id: number) {
    return await this.ivrSettingService.findOneIvrVoiceTemplate(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('voice-template')
  async createVoiceTemplate(@Body() createIvrVoiceTemplateDto: CreateIvrVoiceTemplateDto, @Request() req) {
    return await this.ivrSettingService.createIvrVoiceTemplate(createIvrVoiceTemplateDto, req.user);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('voice-template/:id')
  async updateVoiceTemplate(
    @Param('id') id: number,
    @Body() updateIvrVoiceTemplateDto: UpdateIvrVoiceTemplateDto,
    @Request() req,
  ) {
    return await this.ivrSettingService.updateIvrVoiceTemplate(id, updateIvrVoiceTemplateDto, req.user);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('voice-template/:id')
  async deleteVoiceTemplate(@Param('id') id: number) {
    return await this.ivrSettingService.deleteIvrVoiceTemplate(id);
  }
}
