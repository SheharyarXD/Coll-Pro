import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Script } from './script.entity';
import { CreateScriptDto } from './dto/create-script.dto';
import { UpdateScriptDto } from './dto/update-script.dto';

@Injectable()
export class ScriptService {
  constructor(
    @InjectRepository(Script)
    private repo: Repository<Script>,
  ) {}

  extractKeywords(content: string): string[] {
    const matches = content.match(/\{\{(.*?)\}\}/g);

    return matches?.map((k) => k.replace('{{', '').replace('}}', '')) || [];
  }

  async create(dto: CreateScriptDto, userId: string, organizationId: string) {
    const keywords = this.extractKeywords(dto.content);

    const script = this.repo.create({
      ...dto,
      keywords,
      createdBy: userId,
      organizationId,
    });

    return this.repo.save(script);
  }

  async findAll(query: any, organizationId: string) {
    const { page = 1, limit = 10, search } = query;

    const where: any = {
      organizationId,
    };

    if (search) {
      where.title = Like(`%${search}%`);
    }

    const [data, count] = await this.repo.findAndCount({
      where,
      take: limit,
      skip: (page - 1) * limit,
      order: { createdAt: 'DESC' },
    });

    return {
      data,
      count,
      page,
      limit,
    };
  }

  async findOne(id: string, organizationId: string): Promise<Script> {
    const script = await this.repo.findOne({
      where: { id, organizationId },
    });

    if (!script) {
      throw new NotFoundException('Script not found');
    }

    return script;
  }

  async update(id: string, dto: UpdateScriptDto, organizationId: string) {
    const script = await this.findOne(id, organizationId);

    if (!script) {
      throw new NotFoundException('Script not found');
    }

    if (dto.content) {
      dto['keywords'] = this.extractKeywords(dto.content);
    }

    Object.assign(script, dto);

    return this.repo.save(script);
  }

  async delete(id: string, organizationId: string) {
    const script = await this.findOne(id, organizationId);

    if (!script) {
      throw new NotFoundException('Script not found');
    }

    await this.repo.remove(script);

    return { message: 'Deleted' };
  }

  async toggle(id: string, organizationId: string) {
    const script = await this.findOne(id, organizationId);

    if (!script) {
      throw new NotFoundException('Script not found');
    }

    script.isActive = !script.isActive;

    return this.repo.save(script);
  }
}
