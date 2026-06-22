import { Injectable } from '@nestjs/common';
import { CreateIvrSettingDto } from './dto/create-ivr-setting.dto';
import { UpdateIvrSettingDto } from './dto/update-ivr-setting.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { IvrSetting } from './entities/ivr-setting.entity';
import { Repository } from 'typeorm';
import { IvrMenu } from './entities/ivr-menu.entity';
import { IvrVoiceFile } from './entities/ivr-voice-file.entity';
import { IvrVoiceTemplate } from './entities/ivr-voice-template.entity';
import { CreateIvrMenuDto } from './dto/create-ivr-menu.dto';
import * as path from 'path';
import { join } from 'path';
import { promises as fs, writeFileSync } from 'fs';
import { CreateIvrVoiceFileDto } from './dto/create-ivr-voice-file.dto';
import { UpdateIvrMenuDtoDto } from './dto/update-ivr-menu.dto';
import { CreateIvrVoiceTemplateDto } from './dto/create-ivr-voice-template.dto';
import { UpdateIvrVoiceTemplateDto } from './dto/update-ivr-voice-template.dto';
import { User } from '../user/entities/user.entity';

@Injectable()
export class IvrSettingService {
  constructor(
    @InjectRepository(IvrSetting)
    private readonly ivrSettingRepo: Repository<IvrSetting>,
    @InjectRepository(IvrMenu)
    private readonly ivrMenuRepo: Repository<IvrMenu>,
    @InjectRepository(IvrVoiceFile)
    private readonly ivrVoiceFileRepo: Repository<IvrVoiceFile>,
    @InjectRepository(IvrVoiceTemplate)
    private readonly ivrVoiceTemplateRepo: Repository<IvrVoiceTemplate>,
  ) {}
  async create(createIvrSettingDto: CreateIvrSettingDto) {
    if (createIvrSettingDto.id) {
      const ivrSetting = await this.ivrSettingRepo.findOne({
        where: { id: createIvrSettingDto.id },
      });

      if (!ivrSetting) {
        return this.ivrSettingRepo.save(createIvrSettingDto);
      }

      // Merge & update
      const updated = this.ivrSettingRepo.merge(
        ivrSetting,
        createIvrSettingDto,
      );
      await this.ivrSettingRepo.save(updated);
      return await this.findAll();
    }
    await this.ivrSettingRepo.save(createIvrSettingDto);
    return await this.findAll();
  }

  async findAll() {
    const ivrSetting = await this.ivrSettingRepo.findOne({ where: { id: 1 } });

    const menuOptions = await this.ivrMenuRepo.find();
    const voiceLoggerFiles = await this.ivrVoiceFileRepo.find();
    // If IVR setting not found, return default object
    if (!ivrSetting) {
      return {
        menuOptions,
        voiceLoggerFiles,
      };
    }
    // If found, add child data
    ivrSetting.menuOptions = menuOptions;
    ivrSetting.voiceLoggerFiles = voiceLoggerFiles;

    return ivrSetting;
  }

  findOne(id: number) {
    return `This action returns a #${id} ivrSetting`;
  }

  update(id: number, updateIvrSettingDto: UpdateIvrSettingDto) {
    return `This action updates a #${id} ivrSetting`;
  }

  remove(id: number) {
    return `This action removes a #${id} ivrSetting`;
  }
  async createIvrMenu(createIvrMenuDto: CreateIvrMenuDto) {
    return await this.ivrMenuRepo.save(createIvrMenuDto);
  }
  async updateIvrMenu(id: number, updateIvrMenuDtoDto: UpdateIvrMenuDtoDto) {
    const menu = await this.ivrMenuRepo.findOne({ where: { id: id } });
    if (!menu) {
      return null;
    }
    const updatedMenu = this.ivrMenuRepo.merge(menu, updateIvrMenuDtoDto);
    return await this.ivrSettingRepo.save(updatedMenu);
  }
  async deleteIvrMenu(id: number) {
    return await this.ivrMenuRepo.delete(id);
  }
  async createIvrVoiceFile(
    dto: CreateIvrVoiceFileDto,
    file: Express.Multer.File,
  ) {
    if (!file) {
      throw new Error('File is required');
    }

    // FILE STORAGE PATH
    const uploadDir = join(__dirname, '..', '..', '..', 'uploads/ivr');
    const filePath = join(uploadDir, file.originalname);

    // Save to disk
    writeFileSync(filePath, file.buffer);

    // Prepare DB data
    const payload = {
      ...dto,
      fileName: file.originalname,
      fileSize: file.size,
      fileType: file.mimetype,
      uploadDate: new Date().toISOString(),
      url: `/uploads/ivr/${file.originalname}`,
    };

    // Save into DB
    return await this.ivrVoiceFileRepo.save(payload);
  }
  async deleteIvrVoiceFile(id: number) {
    const file = await this.ivrVoiceFileRepo.findOne({ where: { id: id } });
    if (!file) return null;
    const fullPath = path.join(__dirname, '..', '..', '..', file.url);
    await fs.unlink(fullPath);
    return await this.ivrVoiceFileRepo.delete(id);
  }
  async ivrFile(id: number) {
    return await this.ivrVoiceFileRepo.findOne({ where: { id: id } });
  }
  async ivrFiles(): Promise<IvrVoiceFile[]> {
    return await this.ivrVoiceFileRepo.find();
  }

  // IVR Voice Template Methods
  async createIvrVoiceTemplate(createIvrVoiceTemplateDto: CreateIvrVoiceTemplateDto, user: User) {
    const template = this.ivrVoiceTemplateRepo.create({
      ...createIvrVoiceTemplateDto,
      createdBy: user.id,
      updatedBy: user.id,
    });
    return await this.ivrVoiceTemplateRepo.save(template);
  }

  async findAllIvrVoiceTemplates() {
    return await this.ivrVoiceTemplateRepo.find({ order: { id: 'DESC' } });
  }

  async findOneIvrVoiceTemplate(id: number) {
    return await this.ivrVoiceTemplateRepo.findOne({ where: { id } });
  }

  async updateIvrVoiceTemplate(id: number, updateIvrVoiceTemplateDto: UpdateIvrVoiceTemplateDto, user: User) {
    const template = await this.ivrVoiceTemplateRepo.findOne({ where: { id } });
    if (!template) {
      return null;
    }
    const updatedTemplate = this.ivrVoiceTemplateRepo.merge(template, {
      ...updateIvrVoiceTemplateDto,
      updatedBy: user.id,
    });
    return await this.ivrVoiceTemplateRepo.save(updatedTemplate);
  }

  async deleteIvrVoiceTemplate(id: number) {
    return await this.ivrVoiceTemplateRepo.delete(id);
  }
}
