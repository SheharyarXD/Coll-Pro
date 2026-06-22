import { Injectable } from '@nestjs/common';
import { CreateStatusDto } from './dto/create-status.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Status } from './entities/status.entity';
import { FindOptionsWhere, In, Repository } from 'typeorm';
import { Crmmodule } from '../crmmodule/entities/crmmodule.entity';

@Injectable()
export class StatusService {
  constructor(
    @InjectRepository(Status)
    private readonly statusRepo: Repository<Status>,
    @InjectRepository(Crmmodule)
    private readonly moduleRepo: Repository<Crmmodule>,
  ) {}

  async create(createStatusDto: CreateStatusDto) {
    const { moduleIds, ...statusData } = createStatusDto;
    const status = this.statusRepo.create(statusData);

    // Assign modules if provided
    if (moduleIds && moduleIds.length > 0) {
      const modules = await this.moduleRepo.find({
        where: { id: In(moduleIds) },
      });
      status.modules = modules;
    }

    return await this.statusRepo.save(status);
  }

  async findAll(where?: FindOptionsWhere<Status>) {
    return await this.statusRepo.find({
      where: where ?? {},
      relations: ['modules'],
    });
  }

  async findByModuleId(moduleId: number) {
    return await this.statusRepo
      .createQueryBuilder('status')
      .leftJoinAndSelect('status.modules', 'module')
      .where('module.id = :moduleId', { moduleId })
      .getMany();
  }

  async findOne(id: number) {
    const status = await this.statusRepo.findOne({
      where: { id },
      relations: ['modules'],
    });
    if (!status) {
      throw new Error('Status not found!');
    }
    return status;
  }

  async findOneByWhere(where?: FindOptionsWhere<any>) {
    const status = await this.statusRepo.findOne({
      where: where || {},
      relations: ['modules'],
    });
    if (!status) {
      throw new Error('Status not found!');
    }
    return status;
  }

  async update(id: number, updateStatusDto: UpdateStatusDto) {
    const { moduleIds, ...statusData } = updateStatusDto;
    const status: Status | null = await this.statusRepo.findOne({
      where: { id },
      relations: ['modules'],
    });
    if (!status) {
      throw new Error('Status Not Found');
    }

    // Update basic fields
    const updatedStatus = this.statusRepo.merge(status, statusData);

    // Update modules if provided
    if (moduleIds !== undefined) {
      if (moduleIds.length > 0) {
        const modules = await this.moduleRepo.find({
          where: { id: In(moduleIds) },
        });
        updatedStatus.modules = modules;
      } else {
        updatedStatus.modules = [];
      }
    }

    return await this.statusRepo.save(updatedStatus);
  }

  async remove(id: number) {
    return await this.statusRepo.delete(id);
  }
}
