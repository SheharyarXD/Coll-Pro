import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, FindOptionsWhere, Repository } from 'typeorm';
import { Account } from '../account/entities/account.entity';
import { CreateBatchDto } from './dto/create-batch.dto';
import { UpdateBatchDto } from './dto/update-batch.dto';
import { BatchItemAttribute } from './entities/batch-item-attribute.entity';
import { Batch } from './entities/batch.entity';
import { BatchItem } from './entities/batch_item.entity';

@Injectable()
export class BatchService {
  [x: string]: any;
  clientRepository: any;
  constructor(
    @InjectRepository(Batch)
    private readonly batchRepository: Repository<Batch>,
    @InjectRepository(BatchItem)
    private readonly batchItemRepository: Repository<BatchItem>,
    @InjectRepository(BatchItemAttribute)
    private readonly batchItemAttributeRepo: Repository<BatchItemAttribute>,
    @InjectRepository(Account)
    private readonly accountRepo: Repository<Account>,
  ) {}

  async findAllAttributes() {
    return this.batchItemAttributeRepo.find();
  }

  async createAttribute(attr: Partial<BatchItemAttribute>) {
    const entity = this.batchItemAttributeRepo.create(attr);
    return this.batchItemAttributeRepo.save(entity);
  }
  async create(createBatchDto: CreateBatchDto): Promise<DeepPartial<Batch>> {
    const cleaned: any = {
      ...createBatchDto,
    };
    return await this.batchRepository.save(cleaned);
  }

  async createItem(body: any) {
    const item = this.batchItemRepository.create(body);
    return await this.batchItemRepository.save(item);
  }

  async findAll(where?: FindOptionsWhere<any>) {
    return await this.batchRepository.find({
      where: where || {},
      relations: ['items.batch', 'items.attributes'],
    });
  }

  async findOne(id: number) {
    return await this.batchRepository.findOne({
      where: { id },
    });
  }

  private async findClient(id: number) {
    return await this.clientRepository.findOne({
      where: { id },
    });
  }

  async getBatchesWithFailedFiles() {
    return await this.batchRepository.query(
      'SELECT id, name, type, failed_file as failedFile, error_file as errorFile, error_message as errorMessage,status, created_at as createdAt FROM batches WHERE 1 ORDER BY created_at DESC LIMIT 10',
    );
  }

  async getFailedFileDownload(id: number) {
    const batch = await this.batchRepository.findOne({
      where: { id },
      select: ['failedFile', 'name'],
    });

    console.log('getFailedFileDownload batch:', batch);

    if (!batch || !batch.failedFile) {
      throw new Error('Failed file not found');
    }

    return {
      filePath: batch.failedFile,
      fileName: `${batch.name}_failed_records.xlsx`,
    };
  }

  async update(id: number, updatedBatchDto: UpdateBatchDto) {
    const batch = await this.batchRepository.findOne({ where: { id } });
    if (!batch) {
      return null;
    }
    const updatedBatch = this.batchRepository.merge(
      batch,
      updatedBatchDto as Batch,
    );
    return await this.batchRepository.save(updatedBatch);
  }

  async updateAccount(id: number, updateBatchItemDto: Account) {
    const batchItem = await this.accountRepo.findOne({ where: { id } });
    if (!batchItem) {
      throw new Error('Batch Item not found');
    }
    const updatedBatchItem = this.accountRepo.merge(
      batchItem,
      updateBatchItemDto,
    );
    return await this.accountRepo.save(updatedBatchItem);
  }

  remove(id: number) {
    return `This action removes a #${id} batch`;
  }

  /**
   * 📥 Create items in bulk
   */
  async createItemsBulk(
    items: {
      [p: string]: any;
      batch:
        | {
            id?: DeepPartial<Batch['id']>;
            name?: DeepPartial<Batch['name']>;
            type?: DeepPartial<Batch['type']>;
            description?: DeepPartial<Batch['description']>;
            file?: DeepPartial<Batch['file']>;
            createdAt?: DeepPartial<Batch['createdAt']>;
            updatedAt?: DeepPartial<Batch['updatedAt']>;
            items?: DeepPartial<Batch['items']>;
          }
        | Batch;
      attributes: BatchItemAttribute[];
      account: Account | undefined;
    }[],
  ): Promise<BatchItem[]> {
    const entities = this.batchItemRepository.create(items);
    return this.batchItemRepository.save(entities);
  }
}
