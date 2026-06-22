import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Keyword } from './keyword.entity';
import { CreateKeywordDto } from './dto/create-keyword.dto';
import { UpdateKeywordDto } from './dto/update-keyword.dto';
import { User } from '../user/entities/user.entity';

@Injectable()
export class KeywordService {
  constructor(
    @InjectRepository(Keyword)
    private readonly keywordRepo: Repository<Keyword>,
  ) {}

  findAll() {
    return this.keywordRepo.find({ order: { id: 'DESC' } });
  }

  findOne(id: number) {
    return this.keywordRepo.findOneBy({ id });
  }

  async create(data: CreateKeywordDto, user: User) {
    const keyword = this.keywordRepo.create({
      ...data,
      createdBy: user,
      modifiedBy: user,
    });
    return await this.keywordRepo.save(keyword);
  }

  async update(id: number, data: UpdateKeywordDto, user: User) {
    const existing = await this.keywordRepo.findOneBy({ id });
    if (!existing) throw new Error('Keyword not found');

    Object.assign(existing, data, { modifiedBy: user });
    return await this.keywordRepo.save(existing);
  }

  async remove(id: number) {
    await this.keywordRepo.delete(id);
    return { message: 'Keyword deleted successfully' };
  }
}
