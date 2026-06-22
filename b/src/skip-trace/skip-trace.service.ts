import { Injectable } from '@nestjs/common';
import { CreateSkipTraceDto } from './dto/create-skip-trace.dto';
import { UpdateSkipTraceDto } from './dto/update-skip-trace.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { SkipTrace } from './entities/skip-trace.entity';
import { DeepPartial, FindOptionsWhere, Repository } from 'typeorm';
import { SkipTraceNotes } from './entities/skip-trace-notes.entity';

@Injectable()
export class SkipTraceService {
  constructor(
    @InjectRepository(SkipTrace)
    private skipTraceRepo: Repository<SkipTrace>,
    @InjectRepository(SkipTraceNotes)
    private skipTraceNotesRepo: Repository<SkipTraceNotes>,
  ) {}
  async create(createSkipTraceDto: CreateSkipTraceDto) {
    const skipTrace = this.skipTraceRepo.create(createSkipTraceDto);
    return await this.skipTraceRepo.save(skipTrace);
  }

  async findAll(where?: FindOptionsWhere<SkipTrace>, relations?: string[]) {
    return await this.skipTraceRepo.find({ where: where ?? {}, relations });
  }

  findOne(id: number) {
    return `This action returns a #${id} skipTrace`;
  }

  async update(id: number, updateSkipTraceDto: UpdateSkipTraceDto) {
    const skipTrace: SkipTrace | null = await this.skipTraceRepo.findOne({
      where: { id },
    });
    if (!skipTrace) return null;
    const updatedSkipTrace = this.skipTraceRepo.merge(
      skipTrace,
      updateSkipTraceDto,
    );
    return this.skipTraceRepo.save(updatedSkipTrace);
  }

  remove(id: number) {
    return `This action removes a #${id} skipTrace`;
  }
  async findAllNotes(
    where?: FindOptionsWhere<SkipTraceNotes>,
    relations?: string[],
  ) {
    return await this.skipTraceNotesRepo.find({
      where: where ?? {},
      relations,
    });
  }

  async saveNotes(notes: DeepPartial<SkipTraceNotes>) {
    const skipNotes = this.skipTraceNotesRepo.create(notes);
    return await this.skipTraceNotesRepo.save(skipNotes);
  }

  async deleteNotes(id: number) {
    return this.skipTraceNotesRepo.delete(id);
  }
}
