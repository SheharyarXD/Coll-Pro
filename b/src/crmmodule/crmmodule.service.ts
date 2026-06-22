import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCrmmoduleDto } from './dto/create-crmmodule.dto';
import { UpdateCrmmoduleDto } from './dto/update-crmmodule.dto';
import { Crmmodule } from './entities/crmmodule.entity';

@Injectable()
export class CrmmoduleService {
  constructor(
    @InjectRepository(Crmmodule)
    private readonly moduleRepo: Repository<Crmmodule>,
  ) {}

  create(createCrmmoduleDto: CreateCrmmoduleDto) {
    return this.moduleRepo.save(createCrmmoduleDto);
  }

  findAll() {
    return this.moduleRepo.find();
  }

  findOne(id: number) {
    return this.moduleRepo.findOne({ where: { id } });
  }

  update(id: number, updateCrmmoduleDto: UpdateCrmmoduleDto) {
    return this.moduleRepo.update(id, updateCrmmoduleDto);
  }

  remove(id: number) {
    return this.moduleRepo.delete(id);
  }
}
