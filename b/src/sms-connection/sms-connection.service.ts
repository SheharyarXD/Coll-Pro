import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SmsConnection } from './entities/sms-connection.entity';
import { CreateSmsConnectionDto } from './dto/create-sms-connection.dto';
import axios from 'axios';

@Injectable()
export class SmsConnectionService {
  constructor(
    @InjectRepository(SmsConnection)
    private readonly smsRepo: Repository<SmsConnection>,
  ) {
  }

  // ✅ Create a new SMS connection
  async create(dto: CreateSmsConnectionDto) {
    const existing = await this.smsRepo.findOne({ where: { name: dto.name } });
    if (existing)
      throw new ConflictException('Connection name already exists');

    const connection = this.smsRepo.create(dto);
    return await this.smsRepo.save(connection);
  }

  // ✅ Get all connections
  async findAll() {
    return this.smsRepo.find({
      order: { createdAt: 'DESC' },
    });
  }

  // ✅ Get a single connection by ID
  async findOne(id: number) {
    const conn = await this.smsRepo.findOneBy({ id });
    if (!conn) throw new NotFoundException('SMS Connection not found');
    return conn;
  }

  // ✅ Delete a connection
  async remove(id: number) {
    const conn = await this.findOne(id);
    await this.smsRepo.remove(conn);
    return { message: `Deleted ${conn.name}` };
  }

  // ✅ Test connection (simple GET to endpoint)
  async testConnection(id: number) {
    const conn = await this.findOne(id);
    try {
      const response = await axios.get(conn.endpoint, {
        headers: { Authorization: `Bearer ${conn.apiKey}` },
        timeout: 5000,
      });
      return {
        status: response.status,
        message: 'Connection successful',
      };
    } catch (error) {
      return {
        status: error.response?.status || 500,
        message: error.message,
      };
    }
  }
}
  