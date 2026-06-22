import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  NotFoundException,
  Res,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { AccountService } from './account.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';
import { Between, FindOptionsWhere, In } from 'typeorm';
import { Account } from './entities/account.entity';
import { AccountResource } from '../resources/account.resource';
import { BatchService } from '../batch/batch.service';
import { ClientService } from '../client/client.service';
import { ContactNumberService } from '../contact-number/contact-number.service';
import { Response } from 'express';
import { ExportAccountDto } from './dto/export-account.dto';
import { ExportType, FileService } from '../file/file.service';
import { PaymentService } from '../payment/payment.service';
import * as path from 'node:path';
import * as fs from 'node:fs';
import { pipeline } from 'stream/promises';
import * as mime from 'mime-types';
@Controller()
export class AccountController {
  constructor(
    private readonly accountService: AccountService,
    private readonly clientService: ClientService,
    private readonly batchService: BatchService,
    private readonly fileService: FileService,
    private readonly paymentService: PaymentService,
    private readonly contactNumberService: ContactNumberService,
  ) {}
  @Get('/all/account')
  async accounts(@Query() filter: Record<any, any>) {
    const result = await this.accountService.accounts(filter);
    return { ...result, data: AccountResource.toCollection(result.data) };
  }
  @Get('all-original')
  async getAllOriginalColumns(): Promise<Record<string, unknown>[]> {
    const result = await this.accountService.fetchAllOriginalColumns();
    return (result ?? []) as Record<string, unknown>[];
  }
  @Post()
  create(@Body() createAccountDto: CreateAccountDto) {
    return this.accountService.create(createAccountDto);
  }

  @Get()
  async findAll(@Query() where?: FindOptionsWhere<Account>) {
    const accounts = await this.accountService.findAll(where, [
      'client',
      'batchItems.batch',
      'agent',
      'products',
    ]);
    return AccountResource.toCollection(accounts);
  }
  @Get(':id')
  async findOne(@Param('id') id: string) {
    const account = await this.accountService.findOne(+id);
    if (!account) {
      throw new NotFoundException(`Account with id ${id} not found`);
    }
    return AccountResource.toResponse(account);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateAccountDto: UpdateAccountDto,
  ) {
    // const { clientName, batchNo, phone1, ..._ } = updateAccountDto;
    const { clientName, phone1, ..._ } = updateAccountDto;
    const client = await this.clientService.findOneByWhere({
      name: clientName,
    });
    if (!client) {
      throw new Error('Client not found');
    }
    // const batch = await this.batchService.findOne(Number(batchNo));
    // if (!batch) {
    //   throw new Error('batch not found');
    // }
    const oldAccount = await this.findOne(id);
    const account = {
      client: { id: client.id },
      // batch: { id: batch.id },
      phone1,
      ..._,
    };
    const contact = await this.contactNumberService.findOneByWhere({
      number: oldAccount.phoneNumber ?? undefined,
    });
    if (contact) {
      await this.contactNumberService.update(contact.id, {
        ...contact,
        number: phone1,
      });
    }
    await this.accountService.update(+id, account);
    return await this.findOne(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.accountService.remove(+id);
  }
  @Post('/export/data')
  async exportFile(
    @Body() exportAccountDto: ExportAccountDto,
    @Res() res: Response,
  ) {
    try {
      const { clients, exportFormat, exportType, toDate, fromDate } =
        exportAccountDto;
      let data: Record<any, any>[] = [];
      const where: Record<any, any> = {};
      let row: string = '';
      switch (exportType) {
        case 'debtor':
          row = 'account';
          if (clients?.length > 0) {
            where.clientId = In(clients);
          }
          if (
            toDate &&
            fromDate &&
            fromDate?.trim() !== '' &&
            toDate?.trim() !== ''
          ) {
            const from: Date = new Date(fromDate);
            const to: Date = new Date(toDate);
            from.setHours(0, 0, 0);
            to.setHours(23, 59, 59);
            where.createdAt = Between(from, to);
          }
          data = await this.accountService.findAll(where);
          break;
        case 'payment':
          row = 'payment';
          if (clients?.length > 0) {
            where.account = { clientId: In(clients) };
          }
          if (
            fromDate &&
            toDate &&
            fromDate?.trim() !== '' &&
            toDate?.trim() !== ''
          ) {
            const from: Date = new Date(fromDate);
            const to: Date = new Date(toDate);
            from.setHours(0, 0, 0);
            to.setHours(23, 59, 59);
            where.paymentDate = Between(from, to);
          }
          data = await this.paymentService.findAll(where, ['account']);
          break;
        default:
          throw new Error('Export Type not found');
      }
      let filePath: string = this.fileService.makeFile(
        data,
        exportType,
        exportFormat as ExportType,
        'uploads/temp',
        `${row}s`,
        row,
      );
      if (!filePath) throw new BadRequestException('filePath is required');
      // normalize slashes
      filePath = filePath.replace(/\\/g, '/');

      // remove leading slash
      filePath = filePath.replace(/^\/+/, '');
      const UPLOADS_ROOT = path.resolve(process.cwd(), '');
      // Resolve requested path safely under uploads/
      const absolutePath = path.resolve(UPLOADS_ROOT, filePath);

      if (!absolutePath.startsWith(UPLOADS_ROOT + path.sep)) {
        throw new ForbiddenException('Invalid File path');
      }

      // Check file exists
      if (!fs.existsSync(absolutePath)) {
        throw new NotFoundException('File not found');
      }

      const stat = fs.statSync(absolutePath);
      if (!stat.isFile()) {
        throw new NotFoundException('Not a file');
      }

      // headers
      const contentType =
        mime.lookup(absolutePath) || 'application/octet-stream';
      const downloadName = path.basename(absolutePath);

      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Length', stat.size);
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${downloadName}"`,
      );

      const stream = fs.createReadStream(absolutePath);

      // pipeline handles stream errors properly
      await pipeline(stream, res);

      fs.unlinkSync(absolutePath);
    } catch (error: any) {
      throw new Error(error?.message);
    }
  }
}
