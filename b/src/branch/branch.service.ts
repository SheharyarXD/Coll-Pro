import { Injectable } from '@nestjs/common';
import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Branch } from './entities/branch.entity';
import { Repository } from 'typeorm';

@Injectable()
export class BranchService {
  constructor(
    @InjectRepository(Branch) private readonly branchRepo: Repository<Branch>,
  ) {}
  async create(createBranchDto: CreateBranchDto) {
    const branch = this.branchRepo.create(createBranchDto);
    return await this.branchRepo.save(branch);
  }

  async findAll() {
    return await this.branchRepo.find({});
  }

  async findOne(id: number) {
    return await this.branchRepo.findOne({ where: { id } });
  }

  async update(id: number, updateBranchDto: UpdateBranchDto) {
    const branch = await this.branchRepo.findOne({ where: { id } });
    const updated = { ...branch, ...updateBranchDto };
    return this.branchRepo.save(updated);
  }
  async updateByCondition(
    where: Record<any, any>,
    updateBranchDto: UpdateBranchDto,
  ) {
    await this.branchRepo.update(where, updateBranchDto);
    return this.branchRepo.find({ where });
  }

  async remove(id: number) {
    return await this.branchRepo.delete(id);
  }
}
