import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ContactNumberService } from './contact-number.service';
import { CreateContactNumberDto } from './dto/create-contact-number.dto';
import { UpdateContactNumberDto } from './dto/update-contact-number.dto';
import { FindOptionsWhere, UpdateResult } from 'typeorm';
import { ContactNumber } from './entities/contact-number.entity';
import { ContactNumberResource } from '../resources/contact-number.resource';

@Controller()
export class ContactNumberController {
  constructor(private readonly contactNumberService: ContactNumberService) {}

  @Post()
  async create(@Body() createContactNumberDto: CreateContactNumberDto) {
    const { accountId, ..._ } = createContactNumberDto;
    const contact = {
      ..._,
      account: { id: accountId },
    };
    return ContactNumberResource.toResponse(
      await this.contactNumberService.create(contact),
    );
  }

  @Get()
  async findAll(@Query() where: FindOptionsWhere<ContactNumber>) {
    return ContactNumberResource.toCollection(
      await this.contactNumberService.findAll(where, ['account']),
    );
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const contact = await this.contactNumberService.findOne(+id);
    if (!contact) {
      throw new Error('Contact number not found');
    }
    return ContactNumberResource.toResponse(contact);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateContactNumberDto: UpdateContactNumberDto,
  ) {
    const { accountId, ..._ } = updateContactNumberDto;
    const contact = {
      ..._,
      account: { id: accountId },
    };
    const updatedContact = await this.contactNumberService.update(+id, contact);
    if (!updatedContact) {
      throw new Error('Contact Not Found!');
    }
    return ContactNumberResource.toResponse(updatedContact);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return await this.contactNumberService.remove(+id);
  }
}
