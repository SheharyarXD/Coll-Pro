import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SmsTemplate } from './sms-template.entity';
import { CreateTemplateDto } from './dto/create-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';
import { User } from '../user/entities/user.entity';


@Injectable()
export class SmsTemplateService {
  constructor(
    @InjectRepository(SmsTemplate)
    private readonly templateRepo: Repository<SmsTemplate>,
  ) {}

  findAll() {
    return this.templateRepo.find({ order: { id: 'DESC' } });
  }

  findOne(id: number) {
    return this.templateRepo.findOneBy({ id });
  }

  async create(data: CreateTemplateDto, user: User) {
    const template = this.templateRepo.create({
      ...data,
      createdBy: user.id,
      updatedBy: user.id,
    });
    return await this.templateRepo.save(template);
  }

  async update(id: number, data: UpdateTemplateDto, user: User) {
    await this.templateRepo.update(id, {
      ...data,
      updatedBy: user.id,
    });
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.templateRepo.delete(id);
    return { message: 'Template deleted successfully' };
  }

  async preview(id: number, sampleData: Record<string, string>) {
    const template = await this.findOne(id);
    if (!template) throw new Error('Template not found');

    let content = template.content;
    for (const [key, value] of Object.entries(sampleData)) {
      content = content.replace(new RegExp(`{{${key}}}`, 'g'), value);
    }

    return { preview: content };
  }
}
