import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ContactNumber } from './entities/contact-number.entity';
import { DeepPartial, FindOptionsWhere, Repository } from 'typeorm';

@Injectable()
export class ContactNumberService {

  constructor(
    @InjectRepository(ContactNumber)
    private readonly contactRepo: Repository<ContactNumber>,
  ) {
  }

  async create(createContactNumberDto: DeepPartial<ContactNumber>) {
    const contact = this.contactRepo.create(createContactNumberDto);
    return await this.contactRepo.save(contact);
  }

  async findAll(
    where?: FindOptionsWhere<ContactNumber>,
    relations: string[] = [],
  ) {
    return await this.contactRepo.find({
      where: where || {},
      relations: relations,
    });
  }

  async findOne(id: number, relations: string[] = []) {
    return await this.contactRepo.findOne({
      where: { id },
      relations: relations,
    });
  }

  async findOneByWhere(
    where: FindOptionsWhere<ContactNumber>,
    relations: string[] = [],
  ) {
    return await this.contactRepo.findOne({
      where: where,
      relations: relations,
    });
  }

  async update(id: number, updateContactNumberDto: DeepPartial<ContactNumber>) {
    const contact = await this.contactRepo.findOne({ where: { id } });
    if (!contact) {
      throw new Error('Contact not found!');
    }
    const updatedContact = this.contactRepo.merge(
      contact,
      updateContactNumberDto,
    );
    return await this.contactRepo.save(updatedContact);
  }

  async remove(id: number) {
    return await this.contactRepo.delete(id);
  }
}
