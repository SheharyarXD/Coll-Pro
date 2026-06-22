import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { SkipTraceService } from './skip-trace.service';
import { CreateSkipTraceDto } from './dto/create-skip-trace.dto';
import { UpdateSkipTraceDto } from './dto/update-skip-trace.dto';
import { SkipTraceResponseDto } from './dto/response-skip-trace-dto';
import { SkipTrace } from './entities/skip-trace.entity';
import { SkipTraceNotes } from './entities/skip-trace-notes.entity';
import { SkipTraceNotesResponseDto } from './dto/response-skip-trace-notes-dto';
import { CreateSkipTraceNotesDto } from './dto/create-skip-trace-notes.dto';
import { AccountService } from '../account/account.service';
import { StatusEnum } from '../status/entities/status.entity';

@Controller()
export class SkipTraceController {
  constructor(
    private readonly skipTraceService: SkipTraceService,
    private readonly accountService: AccountService,
  ) {}

  @Post()
  create(@Body() createSkipTraceDto: CreateSkipTraceDto) {
    return this.skipTraceService.create(createSkipTraceDto);
  }

  @Get()
  async findAll() {
    const skipTraces: SkipTrace[] = await this.skipTraceService.findAll({}, [
      'account',
      'requestedBy',
    ]);
    return SkipTraceResponseDto.toCollection(skipTraces);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.skipTraceService.findOne(+id);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateSkipTraceDto: UpdateSkipTraceDto,
  ) {
    const { status, accountId, currentPhone, debtorName, address, email } =
      updateSkipTraceDto;
    if (status === 'verified' && accountId) {
      const status = StatusEnum.New;
      await this.accountService.update(accountId, {
        fullName: debtorName,
        status: status,
        phone1: currentPhone,
        email: email,
        address: address,
      });
    } else if (status === 'unreachable' && accountId) {
      const status = StatusEnum.Unreachable;
      await this.accountService.update(accountId, { status: status });
    }
    return this.skipTraceService.update(+id, updateSkipTraceDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.skipTraceService.remove(+id);
  }

  @Get('notes/:skipTraceId')
  async findAllNotes(@Param('skipTraceId') skipTraceId: number) {
    const skipTraceNotes: SkipTraceNotes[] =
      await this.skipTraceService.findAllNotes(
        {
          skipTraceId: skipTraceId,
        },
        ['createdBy'],
      );
    return SkipTraceNotesResponseDto.toCollection(skipTraceNotes);
  }

  @Post('notes/save')
  async saveNotes(@Body() body: CreateSkipTraceNotesDto) {
    const skipTraceNote: SkipTraceNotes =
      await this.skipTraceService.saveNotes(body);
    return SkipTraceNotesResponseDto.toResponse(skipTraceNote);
  }
  @Delete('notes/delete/:id')
  async deleteNotes(@Param('id') id: number) {
    return await this.skipTraceService.deleteNotes(id);
  }
}
