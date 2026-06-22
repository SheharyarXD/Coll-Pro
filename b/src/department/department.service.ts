import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Department } from './department.entity';

@Injectable()
export class DepartmentService {
  constructor(
    @InjectRepository(Department)
    private departmentRepo: Repository<Department>,
  ) {}

  create(dept: Partial<Department>) {
    const newDept = this.departmentRepo.create(dept);
    return this.departmentRepo.save(newDept);
  }

  findAll() {
    return this.departmentRepo.find();
  }

  async findOne(id: number) {
    const dept = await this.departmentRepo.findOne({ where: { id } });
    if (!dept) throw new NotFoundException('Department not found');
    return dept;
  }

  async update(id: number, data: Partial<Department>) {
    const dept = await this.findOne(id);
    Object.assign(dept, data);
    return this.departmentRepo.save(dept);
  }

  async remove(id: number) {
    const dept = await this.findOne(id);
    return this.departmentRepo.remove(dept);
  }
}
