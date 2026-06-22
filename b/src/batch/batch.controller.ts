import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { FindOptionsWhere } from 'typeorm';
import { QueueService } from '../queue/queue.service';
import { BatchService } from './batch.service';
import { CreateBatchDto } from './dto/create-batch.dto';
import { UpdateBatchDto } from './dto/update-batch.dto';

@Controller()
export class BatchController {
  constructor(
    private readonly batchService: BatchService,
    private readonly queueService: QueueService,
  ) {}

  @Post()
  create(@Body() createBatchDto: CreateBatchDto) {
    return this.batchService.create(createBatchDto);
  }

  @Post('/import')
  async importBatch(
    @Body()
    body: {
      clientId: number;
      fileName: string;
      batchName: string;
      batchType: string;
      description: string;
    },
  ) {
    // job dispatch
    return await this.queueService.addBatchImportJob(body);
  }

  @Get('/failed-files')
  async getFailedFiles() {
    return await this.batchService.getBatchesWithFailedFiles();
  }

  @Get('/download/:id')
  async downloadFailedFile(@Param('id') id: string) {
    return await this.batchService.getFailedFileDownload(+id);
  }

  @Get()
  async findAll(@Query() query: FindOptionsWhere<any>) {
    return await this.batchService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.batchService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateBatchDto: UpdateBatchDto) {
    return this.batchService.update(+id, updateBatchDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.batchService.remove(+id);
  }
  // 🔨 Helpers
  private normalizeKey(key: string): string {
    return key.normalize('NFC').replace(/\s+/g, ' ').trim();
  }

  private normalizeHeadersMap(
    obj: Record<string, string>,
  ): Record<string, string> {
    const normalized: Record<string, string> = {};
    for (const [key, value] of Object.entries(obj)) {
      normalized[this.normalizeKey(key)] = value;
    }
    return normalized;
  }
  private getTotalDebt(accKey: number | string, products: Record<any, any>) {
    return (products[accKey] ?? []).reduce(
      (sum, p) => sum + Number(p.totalDebt),
      0,
    );
  }
}
