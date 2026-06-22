import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { NoteService } from './note.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { AccountService } from '../account/account.service';
import { Note } from './entities/note.entity';
import { FindOptionsWhere } from 'typeorm';
import { NoteResource } from '../resources/note.resource';
import { UserService } from '../user/user.service';
import { ApiResponse } from '@nestjs/swagger';

@Controller()
export class NoteController {
  constructor(
    private readonly noteService: NoteService,
    private readonly accountService: AccountService,
    private readonly userService: UserService,
  ) {}

  @Post()
  @ApiResponse({
    status: 201,
    description: 'The note has been successfully created.',
  })
  async create(@Body() createNoteDto: CreateNoteDto) {
    const { accountId, createdBy, ..._ } = createNoteDto;
    const user = await this.userService.findOneByWhere({ id: createdBy });
    if (!user) {
      throw new Error('User not found');
    }
    const account = await this.accountService.findOne(accountId, []);
    if (!account) {
      throw new Error('Account not found');
    }

    const newNoteDto = {
      account: account,
      user: user,
      ..._,
    };
    const note: Note = await this.noteService.create(newNoteDto);
    return NoteResource.toResponse(note);
  }

  @Get()
  async findAll(@Query() where?: FindOptionsWhere<Note>) {
    const notes: Note[] = await this.noteService.findAll(where);
    return NoteResource.toCollection(notes);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const note: Note | null = await this.noteService.findOne(+id);
    if (!note) {
      throw new Error('Note not found');
    }
    return NoteResource.toResponse(note);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateNoteDto: UpdateNoteDto) {
    const { accountId, createdBy, ..._ } = updateNoteDto;
    await this.noteService.update(+id, _);
    return this.findOne(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.noteService.remove(+id);
  }
}
