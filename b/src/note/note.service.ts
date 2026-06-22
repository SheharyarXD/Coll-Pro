import { Injectable } from '@nestjs/common';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Note } from './entities/note.entity';
import { DeepPartial, FindOptionsWhere, Repository } from 'typeorm';

@Injectable()
export class NoteService {

  constructor(
    @InjectRepository(Note)
    private noteRepo: Repository<Note>,
  ) {}
  async create(createNoteDto: DeepPartial<Note>) {
    const note = this.noteRepo.create(createNoteDto);
    return await this.noteRepo.save(note);
  }

  async findAll(where?: FindOptionsWhere<Note>) {
    return await this.noteRepo.find({
      where: where || {},
      relations: ['account', 'user'],
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findOne(id: number) {
    return await this.noteRepo.findOne({
      where: { id: id },
      relations: ['account', 'user'],
    });
  }
  async update(id: number, updateNoteDto: DeepPartial<Note>) {
    return await this.noteRepo.update(id, updateNoteDto);
  }

  async remove(id: number) {
    return this.noteRepo.delete(id);
  }
}
