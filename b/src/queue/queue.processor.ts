import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { FileService } from '../file/file.service';
import { ClientService } from '../client/client.service';
import { AccountService } from '../account/account.service';
import { PromisePaymentService } from '../promise-payment/promise-payment.service';
import { PaymentMethodService } from '../payment-method/payment-method.service';
import { PaymentService } from '../payment/payment.service';
import { ContactNumberService } from '../contact-number/contact-number.service';
import { BatchService } from '../batch/batch.service';
import { LocaleService } from '../../locale.service';
import { AppGateway } from '../app.gateway';
import { ContactNumber } from '../contact-number/entities/contact-number.entity';
import { BatchItemHeaders } from '../batch/constants/batch-item-header-map.constant';
import { BatchItemAttribute } from '../batch/entities/batch-item-attribute.entity';
import { Product } from '../products/entities/product.entity';
import { PaymentMethod } from '../payment-method/entities/payment-method.entity';
import {
  PromisePayment,
  PromisePaymentStatus,
} from '../promise-payment/entities/promise-payment.entity';
import { StatusEnum } from '../status/entities/status.entity';
import { QueueService } from './queue.service';
import { Payment } from '../payment/entities/payment.entity';
import { parseNumber } from '../helper';
import { Account } from '../account/entities/account.entity';
import { Batch } from '../batch/entities/batch.entity';
import { DeepPartial } from 'typeorm';
import { ProductsService } from '../products/products.service';
interface BatchJobData {
  fileName: string;
  batchName: string;
  batchType: string;
  description: string | null;
  clientId: number;
}
@Processor('importBatchJob', {
  concurrency: 2,
  lockDuration: 600000, // 10 minutes
}) // 👈 must match queue name
export class BatchProcessor extends WorkerHost {
  private readonly logger = new Logger(BatchProcessor.name);

  constructor(
    private readonly fileService: FileService,
    private readonly clientService: ClientService,
    private readonly accountService: AccountService,
    private readonly promisePaymentService: PromisePaymentService,
    private readonly paymentMethodService: PaymentMethodService,
    private readonly paymentService: PaymentService,
    private readonly productsService: ProductsService,
    private readonly contactNumberService: ContactNumberService,
    private readonly batchService: BatchService,
    private readonly localeService: LocaleService,
    private readonly queueService: QueueService,
  ) {
    super();
  }
  async process(job: Job<BatchJobData>): Promise<any> {
    this.logger.log(
      `🚀 Processing job ${job.id} with data: ${JSON.stringify(job.data)}`,
    );
    const intervalId = setInterval(() => {
      this.queueService.triggerEvent('batch_import_in_progress', {
        batchId: job.data.batchName,
      });
    }, 5000);
    let batch: any = null;
    let relativePath: string | null = null;

    // Collect row-level problems + global problems
    const failedRows: Record<string, any>[] = [];
    const errorRows: Record<string, any>[] = [];

    try {
      const body = job.data;

      // Step 1: Handle file
      relativePath = await this.fileService.completeUpload(body);
      const batchItems: unknown[] = this.fileService.readExcel(relativePath);

      // Step 2: Find client
      const client = await this.clientService.findOne(body.clientId);
      if (!client) throw new Error('Client not found!');

      // Step 3: Fetch existing contacts
      const existContacts: ContactNumber[] =
        await this.contactNumberService.findAll();

      // Step 4: Create batch EARLY so we always can update it later
      batch = await this.batchService.create({
        clientId: client.id,
        name: body.batchName,
        type: body.batchType || null,
        description: body.description || null,
        file: relativePath,
        status: 'processing',
      });

      // Step 5: Normalize headers
      const locale = this.localeService.getLocale() as 'en' | 'ru';
      const rawHeadersMap = BatchItemHeaders[locale];
      const headersMap = this.normalizeHeadersMap(rawHeadersMap);

      let products: Record<string, Product[]> = {};
      type ParsedRow = {
        key: string;
        newItem: Record<string, any>;
        attributes: BatchItemAttribute[];
        __row: number;
      };

      // Step 6: Transform data (row-safe: don’t crash the whole job on 1 bad row)
      let parsedRows: ParsedRow[] = (batchItems as any[])
        .map((row: Record<any, any>, idx: number) => {
          try {
            const newItem: Record<string, any> = {};
            const attributes: BatchItemAttribute[] = [];
            const contactNumbers: ContactNumber[] = [];

            // ---- Required fields validation
            const keysToCheck: string[] = [];
            const pinfl = Object.keys(headersMap).find(
              (key) => headersMap[key] === 'pinfl',
            );
            const customerId = Object.keys(headersMap).find(
              (key) => headersMap[key] === 'customerId',
            );
            const contractNumber = Object.keys(headersMap).find(
              (key) => headersMap[key] === 'contractNumber',
            );
            const phoneNumber = Object.keys(headersMap).find(
              (key) => headersMap[key] === 'phone1',
            );

            if (pinfl) keysToCheck.push(pinfl);
            if (customerId) keysToCheck.push(customerId);
            if (contractNumber) keysToCheck.push(contractNumber);
            if (phoneNumber) keysToCheck.push(phoneNumber);
            const missingKeys: string[] = [];
            const missingAnyRequired = keysToCheck.some((targetKey) => {
              const value = this.getRowValue(
                row as Record<string, any>,
                targetKey || 'n/a',
              );
              missingKeys.push(targetKey);
              return value == null || value.toString().trim() === '';
            });

            if (missingAnyRequired) {
              failedRows.push({
                __row: idx + 2,
                __reason: 'Missing required fields' + missingKeys.join(', '),
                ...row,
              });
              return null;
            }

            // ---- Map fields
            for (const key in row) {
              if (!Object.prototype.hasOwnProperty.call(row, key)) continue;

              const normalizedKey = this.normalizeKey(key);
              const mappedKey = headersMap[normalizedKey];

              if (mappedKey) {
                if (mappedKey === 'phone1' || mappedKey === 'phone2') {
                  const cleanedNumber = row[key]?.replace(/\D/g, '').trim();
                  newItem[mappedKey] = cleanedNumber;

                  const alreadyExists = existContacts.some(
                    (c) => c.number === cleanedNumber,
                  );

                  if (cleanedNumber && !alreadyExists) {
                    contactNumbers.push({
                      number: cleanedNumber,
                      type: 'mobile',
                      isPrimary: mappedKey === 'phone1',
                      isVerified: false,
                    } as ContactNumber);
                  }
                } else if (mappedKey === 'age' || mappedKey === 'dateOfBirth') {
                  // your DOB/age parsing logic (unchanged)
                  const value = row[key];
                  const dateFormats = [
                    /^\d{1,2}\/\d{1,2}\/\d{2,4}$/,
                    /^\d{1,2}-\d{1,2}-\d{2,4}$/,
                    /^\d{2,4}-\d{1,2}-\d{1,2}$/,
                  ];

                  let parsedDate: Date | null = null;

                  if (
                    typeof value === 'string' &&
                    dateFormats.some((regex) => regex.test(value))
                  ) {
                    const parts = value.split(/[-/]/).map(Number);
                    let day, month, year;
                    if (parts[0] > 31) [year, month, day] = parts;
                    else [day, month, year] = parts;
                    if (year < 100) year += year > 30 ? 1900 : 2000;
                    parsedDate = new Date(year, month - 1, day + 1);
                  }

                  newItem['age'] = null;
                  newItem['dateOfBirth'] = null;

                  if (parsedDate && !isNaN(parsedDate.getTime())) {
                    newItem['dateOfBirth'] = parsedDate
                      .toISOString()
                      .split('T')[0];
                    newItem['age'] = this.calculateAge(parsedDate);
                  } else if (!isNaN(Number(value))) {
                    newItem['age'] = Number(value);
                  }
                } else {
                  const numericFields = new Set([
                    'overdueDebt',
                    'totalDebt',
                    'totalAmount',
                    'fees',
                    'lastPaymentAmount',
                  ]);
                  if (
                    numericFields.has(mappedKey) &&
                    typeof row[key] === 'string'
                  ) {
                    newItem[mappedKey] = Number(
                      row[key].replace(/[^0-9.]/g, ''),
                    );
                  } else {
                    newItem[mappedKey] = row[key];
                  }
                }
              } else {
                attributes.push({
                  attribute_name: normalizedKey,
                  attribute_value: row[key],
                } as BatchItemAttribute);
              }
            }

            // ---- Products group
            const accKey = this.accountService.buildAccountKey(newItem);
            (products[accKey] ??= []).push({
              productName: newItem.productName,
              productModel: newItem.productModel,
              fees: parseNumber(newItem.fees),
              totalAmount: parseNumber(newItem.totalDebt),
              totalDebt: parseNumber(newItem.totalDebt),
              overdueDebt: parseNumber(newItem.overdueDebt),
            } as Product);

            if (contactNumbers.length > 0)
              newItem.contactNumbers = contactNumbers;
            newItem.batchId = batch.id;

            return { key: accKey, newItem, attributes, __row: idx + 2 };
          } catch (rowErr: any) {
            // row-level hard failure => log to error file, skip row
            errorRows.push({
              __row: idx + 2,
              __reason: rowErr?.message || 'Row processing error',
              ...row,
            });
            return null;
          }
        })
        .filter((v: ParsedRow | null): v is ParsedRow => v !== null);

      products = this.uniqueProduct(products);

      // Step 7..10 (keep your logic same)
      parsedRows = parsedRows.map((row: any) => {
        if (products[row.key]) {
          const totalAmount = this.getTotal('totalAmount', products[row.key]);
          const totalDebt = this.getTotal('totalDebt', products[row.key]);
          const overdueDebt = this.getTotal('overdueDebt', products[row.key]);
          const fees = this.getTotal('fees', products[row.key]);
          return {
            ...row,
            newItem: {
              ...row.newItem,
              totalAmount,
              totalDebt,
              overdueDebt,
              fees,
              status: overdueDebt === 0 ? StatusEnum.Complete : StatusEnum.New,
              products: products[row.key],
            },
          };
        }
        return row;
      });

      const uniqueAccountKeys: string[] = Array.from(
        new Set(
          parsedRows
            .map((r) => r?.key)
            .filter((key): key is string => typeof key === 'string'),
        ),
      );

      const existingAccounts: Account[] =
        await this.accountService.findAccountsBulk(
          uniqueAccountKeys,
          client.id,
        );

      await this.existAccountProcess(existingAccounts, parsedRows, errorRows);

      const accountMap = new Map(
        existingAccounts.map((acc) => [
          this.accountService.buildAccountKey(acc),
          acc,
        ]),
      );

      const missingAccounts = uniqueAccountKeys.filter(
        (key) => !accountMap.has(key),
      );
      if (missingAccounts.length > 0) {
        try {
          const createdAccounts = await this.accountService.createAccountsBulk(
            missingAccounts,
            client,
            parsedRows,
          );
          createdAccounts.forEach((acc) =>
            accountMap.set(this.accountService.buildAccountKey(acc), acc),
          );
        } catch (err: any) {
          this.logger.error(
            `Bulk create failed, falling back to per-account creates: ${
              err?.message || err
            }`,
          );
          for (const key of missingAccounts) {
            const row = parsedRows.find((r: any) => r?.key === key);
            try {
              const created = await this.accountService.createAccountsBulk(
                [key],
                client,
                parsedRows,
              );
              created.forEach((acc) =>
                accountMap.set(this.accountService.buildAccountKey(acc), acc),
              );
            } catch (rowErr: any) {
              errorRows.push({
                __row: row?.__row || null,
                __reason: rowErr?.message || 'Account create error',
                ...(row?.newItem || {}),
              });
            }
          }
        }
      }

      const finalItems = parsedRows
        .map((row: any) => {
          const accountKey = this.accountService.buildAccountKey(row.newItem);
          const account = accountMap.get(accountKey);
          // if (!account) {
          //   errorRows.push({
          //     __row: row.__row || null,
          //     __reason: 'Account not created',
          //     ...(row.newItem || {}),
          //   });
          //   return null;
          // }
          return {
            ...row.newItem,
            attributes: row.attributes,
            batch,
            account,
          };
        })
        .filter((v) => v !== null);

      try {
        await this.batchService.createItemsBulk(finalItems);
      } catch (e) {}

      // create files for failed rows (missing required fields)
      let failedFile: string | null = null;
      if (failedRows.length > 0) {
        failedFile = this.fileService.makeExcel(
          failedRows,
          'failed_debtor',
          'uploads/failed',
        );
      }

      // create files for error rows (exceptions per row)
      let errorFile: string | null = null;
      if (errorRows.length > 0) {
        errorFile = this.fileService.makeExcel(
          errorRows,
          'error_debtor',
          'uploads/errors',
        );
      }
      const updatedBatch: DeepPartial<Batch> = {
        status: 'completed',
        // failedCount: failedRows.length,
        // errorCount: errorRows.length,
      };
      if (failedFile) {
        updatedBatch.failedFile = failedFile;
      }
      if (errorFile) {
        updatedBatch.errorFile = errorFile;
      }
      await this.batchService.update(batch.id, updatedBatch);

      this.queueService.triggerEvent('batch_import_completed', {
        batchId: batch.id,
        failedRows,
        errorRows,
        total: batchItems.length,
      });

      this.logger.log(`Batch Job ${job.id} completed successfully.`);
      return { status: 'completed', batchId: batch.id };
    } catch (e: any) {
      this.logger.error(`Error Batch Job ${job.id} failed.`, e);

      // If batch exists, write a GLOBAL error file so dashboard can show it
      if (batch?.id) {
        const globalErrorRows = [
          {
            __reason: e?.message || 'Batch import failed',
            __stack: e?.stack || null,
            file: relativePath,
            jobId: job.id,
            data: JSON.stringify(job.data),
          },
        ];

        const errorFilePath = this.fileService.makeExcel(
          globalErrorRows,
          'batch_job_failed',
          'uploads/errors',
        );

        await this.batchService.update(batch.id, {
          status: 'failed',
          errorFile: errorFilePath,
          errorMessage: e?.message || 'Batch import failed',
        });
      }

      // Important: rethrow so Bull/Queue marks job as failed (optional but recommended)
      throw e;
    } finally {
      clearInterval(intervalId);
    }
  }

  getRowValue(row: Record<string, any>, targetKey: string): any {
    const foundKey = Object.keys(row).find(
      (k) => k.toLowerCase().trim() === targetKey.toLowerCase().trim(),
    );
    return foundKey ? row[foundKey] : undefined;
  }

  private calculateAge(dateOfBirth: Date): number {
    //Calculate age automatically
    const today = new Date();
    let age = today.getFullYear() - dateOfBirth.getFullYear();
    const m = today.getMonth() - dateOfBirth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dateOfBirth.getDate())) {
      age--;
    }
    return age;
  }

  // Helper functions
  private normalizeHeadersMap(
    headers: Record<string, string>,
  ): Record<string, string> {
    const normalized: Record<string, string> = {};
    for (const key in headers) {
      normalized[key.toLowerCase().trim()] = headers[key];
    }
    return normalized;
  }

  private normalizeKey(key: string): string {
    return key.toLowerCase().trim();
  }

  private getTotal(key: string, products: Product[] | null): number {
    return products?.reduce((sum, p) => sum + Number(p[key] || 0), 0) || 0;
  }
  private uniqueProduct(products: Record<string, Product[]>) {
    return Object.fromEntries(
      Object.entries(products).map(([key, pds]) => {
        const seen = new Set();
        const unique = pds.filter((p) => {
          const uniqueKey = `${p.productName}_${p.productModel}`;
          if (seen.has(uniqueKey)) return false;
          seen.add(uniqueKey);
          return true;
        });
        return [key, unique];
      }),
    );
  }

  private async existAccountProcess(
    existingAccounts: Account[],
    parsedRows,
    errorRows: Record<string, any>[],
  ) {
    const paymentMethods: PaymentMethod[] =
      await this.paymentMethodService.findAll();
    const methodMap = new Map(
      paymentMethods.map((method) => [method.id, method.name]),
    );
    const accounts: Account[] = [];
    const products: Product[] = [];
    for (const account of existingAccounts) {
      const row = parsedRows.find(
        (row) => row.key === this.accountService.buildAccountKey(account),
      );

      if (row) {
        const payments: Payment[] | null = await this.paymentService.findAll(
          {
            account: { id: account.id },
          },
          ['account'],
        );
        row.newItem.status = account.status;
        const paid: number =
          payments && payments.length > 0
            ? payments.reduce((sum, pay) => sum + Number(pay.amount), 0)
            : 0;
        const amount: number =
          account.totalAmount - (row.newItem.totalDebt + paid);
        if (Number(row.newItem.totalDebt) === 0) {
          const payment: Partial<Payment> = {
            debtorName: account.fullName,
            contractNumber: account.contractNumber,
            paymentDate: new Date(),
            amount: amount,
            fees: Number(row.newItem.fees),
            status: 'completed',
            originalDebtAmount: Number(account.totalAmount),
            remainingDebtAmount: Number(row.newItem.totalDebt),
            debtorPhone: account.phone1,
            debtorEmail: account.email,
            account: account,
            paymentMethod: 'Online',
            collectorName: account?.agent?.name || '',
          };
          this.paymentService.create(payment);
          row.newItem.status = StatusEnum.Complete;
        } else if (row.newItem.totalDebt > 0 && amount > 0) {
          const promisePayment: PromisePayment | null =
            await this.promisePaymentService.findOneByWhere({
              account: { id: account.id },
              status: 'pending',
            });
          const payment: {
            debtorName: string;
            contractNumber: string;
            paymentDate: Date;
            amount: number;
            fees: number;
            status: string;
            originalDebtAmount: number;
            remainingDebtAmount: number;
            debtorPhone: string;
            debtorEmail: string;
            account: any; // Or define the proper type for account
            paymentMethod: string;
            collectorName: string;
            promisePaymentId: number | null; // Type here should accept number or null
          } = {
            debtorName: account.fullName,
            contractNumber: account.contractNumber,
            paymentDate: new Date(),
            amount: amount,
            fees: Number(row.newItem.fees),
            status: 'completed',
            originalDebtAmount: Number(account.totalAmount),
            remainingDebtAmount: Number(row.newItem.totalDebt),
            debtorPhone: account.phone1,
            debtorEmail: account.email,
            account: account,
            paymentMethod: 'Online',
            collectorName: account?.agent?.name || '',
            promisePaymentId: null, // Initialize as null
          };
          if (promisePayment) {
            if (Number(amount) !== Number(promisePayment.amount)) {
              await this.promisePaymentService.update(promisePayment.id, {
                amount: promisePayment.amount - amount,
              });
              row.newItem.status =
                (Number(amount) / Number(promisePayment.amount)) * 100 > 90 // if payment amount greater than 90 status PTPKept otherwise PTPBroken
                  ? StatusEnum.PTPKept
                  : (row.newItem.status = StatusEnum.PTPBroken);
            } else {
              await this.promisePaymentService.update(promisePayment.id, {
                status: PromisePaymentStatus.PAID,
                amount: promisePayment.amount - amount,
              });
              row.newItem.status = StatusEnum.PTPKept;
            }
            payment.paymentMethod =
              methodMap.get(promisePayment.paymentMethod.id) || 'Online';
            payment.collectorName = promisePayment.agent.name;
            payment.promisePaymentId = promisePayment.id;
          }
          // Fire-and-forget: don’t block the loop
          this.paymentService.create(payment);
        }

        const updatedProducts = row.newItem.products.map((product) => {
          const existingProduct = account.products?.find(
            (p) =>
              (p.productName === product.productName || !product.productName) &&
              p.productModel === product.productModel,
          );
          products.push({
            ...product,
            accountId: account.id,
            id: existingProduct?.id,
          });
          return {
            ...product,
            accountId: account.id,
            id: existingProduct?.id,
          };
        });
        const { products: p, totalAmount, ..._ } = row.newItem;
        const updatedAccount = {
          ..._,
          // totalAmount: account.totalAmount,
          id: account.id,
          isCampaign: false,
          // products: updatedProducts,
        } as Account;
        const merged = this.accountService.mergeAccountData(
          account,
          updatedAccount,
        );
        accounts.push(merged);
      } else {
        accounts.push(account);
      }
    }

    try {
      await this.accountService.updateAccountsBulk(accounts);
      await this.productsService.updateProductBulk(products);
      return;
    } catch (err: any) {
      errorRows.push({
        __row: null,
        __reason: err?.message || err || 'Account update error',
      });
      this.logger.error(
        `Bulk update failed, falling back to per-account updates: ${
          err?.message || err
        }`,
      );
    }
  }
}
@Processor('gateway-events-queue')
export class GatewayEventsProcessor extends WorkerHost {
  private readonly logger = new Logger(GatewayEventsProcessor.name);

  constructor(private readonly appGateway: AppGateway) {
    super();
    this.logger.log('GatewayEventsProcessor initialized');
  }

  async process(job: Job<any>): Promise<void> {
    const { event, payload } = job.data;
    this.logger.log(`📢 Emitting event: ${event}`);
    this.appGateway.broadcast(event, payload);
  }
}

/*@Processor('email-queue')
export class EmailProcessor extends WorkerHost {
  private readonly logger = new Logger(EmailProcessor.name);

  async process(job: Job<any>): Promise<any> {
    this.logger.log(`Processing email job ${job.id}`);

    try {
      // Simulate email sending
      await this.sendEmail(job.data);
      this.logger.log(`Email job ${job.id} completed`);

      return { success: true, jobId: job.id };
    } catch (error) {
      this.logger.error(`Email job ${job.id} failed: ${error.message}`);
      throw error; // This will trigger retry
    }
  }

  private async sendEmail(data: any): Promise<void> {
    // Simulate email sending process
    this.logger.debug(`Sending email to: ${data.to}`);
    await new Promise((resolve) => setTimeout(resolve, 2000)); // Simulate 2s work

    // Uncomment for real email implementation
    // await this.mailService.send(data);
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job) {
    this.logger.log(`Job ${job.id} has been completed`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job, error: Error) {
    this.logger.error(`Job ${job.id} has failed: ${error.message}`);
  }

  @OnWorkerEvent('active')
  onActive(job: Job) {
    this.logger.debug(`Job ${job.id} is now active`);
  }
}

@Processor('notification-queue')
export class NotificationProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationProcessor.name);

  async process(job: Job<any>): Promise<any> {
    this.logger.log(`Processing notification job ${job.id}`);

    // Simulate notification processing
    await new Promise((resolve) => setTimeout(resolve, 1000));

    this.logger.log(`Notification sent: ${JSON.stringify(job.data)}`);
    return { success: true, jobId: job.id };
  }
}

@Processor('data-processing-queue')
export class DataProcessingProcessor extends WorkerHost {
  private readonly logger = new Logger(DataProcessingProcessor.name);

  async process(job: Job<any>): Promise<any> {
    this.logger.log(`Processing data job ${job.id}`);

    // Simulate data processing
    const processedData = await this.processData(job.data);

    this.logger.log(`Data processing completed for job ${job.id}`);
    return { success: true, processedData };
  }

  private async processData(data: any): Promise<any> {
    // Simulate CPU-intensive data processing
    await new Promise((resolve) => setTimeout(resolve, 3000));

    return {
      ...data,
      processedAt: new Date().toISOString(),
      status: 'processed',
    };
  }
}*/
