import { Injectable } from '@nestjs/common';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Permission } from './entities/permission.entity';
import { Repository } from 'typeorm';

@Injectable()
export class PermissionService {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}
  async create(createPermissionDto: CreatePermissionDto) {
    const permission = this.permissionRepository.create(createPermissionDto);
    await this.permissionRepository.save(permission);
    return permission;
  }

  findAll() {
    return this.permissionRepository.find({});
  }

  findOne(id: number) {
    return this.permissionRepository.findOne({where: { id }});

  }

  async update(id: number, updatePermissionDto: UpdatePermissionDto) {
    const permission = await this.permissionRepository.findOne({ where: { id } });
    if (!permission) throw new Error('Permission not found');
    permission.name = updatePermissionDto.name;
    await this.permissionRepository.save(permission);
    return permission;
  }

  remove(id: number) {
    return this.permissionRepository.delete(id);
  }
}
