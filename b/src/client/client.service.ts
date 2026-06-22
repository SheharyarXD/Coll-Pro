import { Injectable } from '@nestjs/common';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Client } from './entities/client.entity';
import { FindOptionsWhere, ILike, Repository } from 'typeorm';

@Injectable()
export class ClientService {
  constructor(
    @InjectRepository(Client) private clientRepository: Repository<Client>,
  ) {}
  async create(createClientDto: CreateClientDto): Promise<Client> {
    return await this.clientRepository.save(createClientDto);
  }

  async findAll(query) {
    const where: any = {};
    if (query?.industry && query.industry !== 'all') {
      where.industry = query.industry;
    }
    if (query?.status && query.status != 'all') {
      let isActive: boolean = query.status === 'active';
      where.isActive = isActive;
    }
    if (query?.search) {
      where.name = ILike(`%${query.search}%`); // 👈 case-insensitive LIKE
      // or Like(`%${query.search}%`) for case-sensitive
    }
    return await this.clientRepository.find({ where, relations: ['user'] });
  }

  async findOne(id: number) {
    return await this.clientRepository.findOne({ where: { id } });
  }
  async findOneByWhere(where?: FindOptionsWhere<Client>) {
    return await this.clientRepository.findOne({ where: where || {} });
  }
  update(id: number, updateClientDto: UpdateClientDto) {
    return `This action updates a #${id} client`;
  }

  async remove(id: number) {
    return await this.clientRepository.delete(id);
  }
}
