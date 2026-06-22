import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import axios from 'axios';
import * as crypto from 'crypto';
import { randomUUID } from 'crypto';
import { SmsConnection } from '../sms-connection/entities/sms-connection.entity';
import { Account } from '../account/entities/account.entity';
import { SchedulerRegistry } from '@nestjs/schedule';
//import { sms_reports } from './entities/sms-report.entity';
import { Between } from 'typeorm';
import { SmsLog } from './entities/sms-log.entity';
import { User } from 'src/user/entities/user.entity';

@Injectable()
export class SmsService { 
  constructor(
    @InjectRepository(SmsConnection)
    private readonly connectionRepo: Repository<SmsConnection>,

    @InjectRepository(Account)
    private readonly accountRepo: Repository<Account>,
    private readonly schedulerRegistry: SchedulerRegistry,
    @InjectRepository(SmsLog)
    private readonly smsLogRepo: Repository<SmsLog>,
  ) {}

  /*  Schedules or sends SMS immediately */
  async sendBulkSms(payload: any, user: User) {
    const { sendBulkDate, sendBulkTime } = payload;

    // If date & time provided => schedule send
    if (sendBulkDate && sendBulkTime) {
      const combined = new Date(
        `${sendBulkDate.trim()} ${sendBulkTime.trim()}`,
      );
      const now = new Date();

      if (isNaN(combined.getTime())) {
        throw new BadRequestException('Invalid scheduled date or time.');
      }
      const delay = combined.getTime() - now.getTime();

      if (delay <= 0) {
        throw new BadRequestException('Scheduled time must be in the future.');
      }

      const jobName = `bulkSms_${Date.now()}`;
      console.log(
        ` SMS scheduled for ${combined.toISOString()} (Job: ${jobName})`,
      );

      const timeout = setTimeout(() => {
        console.log(` Executing scheduled SMS: ${jobName}`);
        this.executeBulkSend(payload, user)
          .then(() => {
            this.schedulerRegistry.deleteTimeout(jobName);
          })
          .catch((err) => {
            console.error(`❌ Scheduled SMS failed [${jobName}]:`, err.message);
            this.schedulerRegistry.deleteTimeout(jobName);
          });
      }, delay);

      this.schedulerRegistry.addTimeout(jobName, timeout);

      return { message: 'SMS scheduled successfully', scheduledAt: combined };
    }

    // Otherwise, send immediately
    return this.executeBulkSend(payload, user);
  }

  /**  Actual sending logic */
  private async executeBulkSend(payload: any, user: User) {
    const { connectionId, accountIds, message, sendBulkDate, sendBulkTime } =
      payload;

    if (
      !connectionId ||
      !Array.isArray(accountIds) ||
      accountIds.length === 0 ||
      !message
    ) {
      throw new BadRequestException('Missing required SMS parameters.');
    }

    // Fetch connection
    const connection = await this.connectionRepo.findOne({
      where: { id: connectionId },
    });
    if (!connection) throw new BadRequestException('Connection not found.');

    const { endpoint, apiKey, apiSecret } = connection;

    // Fetch accounts
    const accounts = await this.accountRepo.findByIds(accountIds);
    if (!accounts.length)
      throw new BadRequestException('No valid accounts found.');

    const phoneNumbers = accounts.map((acc) => acc.phone1).filter(Boolean);
    if (!phoneNumbers.length)
      throw new BadRequestException('No phone numbers found.');

    // Prepare auth
    const utime = Math.floor(Date.now() / 1000);
    const token = this.generateMd5Token(
      'MulticastSMS',
      apiKey,
      apiSecret || '',
      utime,
    );
    const headers = {
      'Content-Type': 'application/json',
      'X-Access-Token': token,
    };

    // Prepare validity times
    let futureValidityTime: string | undefined;

    // Default validity time (24h later)
    const defaultDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const yyyy = defaultDate.getUTCFullYear();
    const mm = String(defaultDate.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(defaultDate.getUTCDate()).padStart(2, '0');
    const hh = String(defaultDate.getUTCHours()).padStart(2, '0');
    const mi = String(defaultDate.getUTCMinutes()).padStart(2, '0');
    const ss = String(defaultDate.getUTCSeconds()).padStart(2, '0');
    const validityTime = `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;

    // Build messages
    const messages = accounts
      .map((acc) => {
        const phone = acc.phone1;
        if (!phone) return null;

        let personalizedText = message;
        const matches = message.match(/\[\[(.*?)\]\]/g);

        if (matches) {
          matches.forEach((match) => {
            const key = match.replace(/\[\[|\]\]/g, '');
            const camelKey = this.toCamelCase(key);
            let value = acc[camelKey] ?? '';
            if (value instanceof Date)
              value = value.toISOString().split('T')[0];
            personalizedText = personalizedText.replaceAll(match, value);
          });
        }

        return {
          smsid: randomUUID(),
          phone,
          text: personalizedText,
        };
      })
      .filter(Boolean);

    if (messages.length === 0)
      throw new BadRequestException('No valid phone numbers found.');

    // Build API request body
    const body = {
      utime,
      username: apiKey,
      service: { service: 4 },
      settings: {
        textsource: 'defaulttext',
        defaulttext: message,
        defaultvalidityTime: validityTime,
      },
      messages,
    };

    // Debug info
    console.log('--- BULK SMS Sending Debug ---');
    console.log('Endpoint:', `${endpoint}/MulticastSMS`);
    console.log('Recipients:', phoneNumbers);
    console.log('Payload:', JSON.stringify(body, null, 2));
    console.log('--------------------------------');

    // Send request
    try {
      const response = await axios.post(`${endpoint}/MulticastSMS`, body, {
        headers,
      });
      console.log('Sayqal Response:', response.data);
      await Promise.all(
        messages.map(async (msg) => {
          const account = accounts.find((a) => a.phone1 === msg?.phone);
          await this.smsLogRepo.save({
            connection_id: connectionId,
            account_id: account?.id,
            phone: msg?.phone,
            text: msg?.text,
            payload: body,
            response: response.data,
            status: 'sent',
            scheduled: !!(sendBulkDate && sendBulkTime),
            scheduledAt:
              sendBulkDate && sendBulkTime
                ? new Date(`${sendBulkDate} ${sendBulkTime}`)
                : undefined,
            userId: user.id,
          });
        }),
      );

      return {
        message: 'Messages sent successfully.',
        response: response.data,
      };
    } catch (error: any) {
      console.error(' SMS send error:', error.response?.data || error.message);
      throw new BadRequestException({
        message: 'Failed to send messages.',
        error: error.response?.data || error.message,
      });
    }
  }

  async sendSingleSms(
    payload: {
      phone: string;
      text: string;
      accountId?: number;
      connectionId?: number;
    },
    user: User,
  ) {
    const { phone, text, accountId, connectionId } = payload;

    if (!phone || !text) {
      throw new BadRequestException('Phone and text are required.');
    }

    //  Default Sayqal credentials
    const username = 'ooocollpro';
    const secretKey = '16cbf6b0b93c5922808b2b7fa9926865';
    const endpoint = 'https://routee.sayqal.uz';

    //  Generate token
    const utime = Math.floor(Date.now() / 1000);
    const token = this.generateMd5Token(
      'TransmitSMS',
      username,
      secretKey,
      utime,
    );

    const headers = {
      'Content-Type': 'application/json',
      'X-Access-Token': token,
    };

    // Default validity time (+24h)
    const validity = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const yyyy = validity.getUTCFullYear();
    const mm = String(validity.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(validity.getUTCDate()).padStart(2, '0');
    const hh = String(validity.getUTCHours()).padStart(2, '0');
    const mi = String(validity.getUTCMinutes()).padStart(2, '0');
    const ss = String(validity.getUTCSeconds()).padStart(2, '0');
    const validityTime = `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;

    // Build request body
    const body = {
      utime,
      username,
      service: { service: 4 },
      message: {
        smsid: randomUUID(),
        phone,
        text,
        validityTime,
      },
    };

    // Debug info
    console.log('--- Single SMS Sending ---');
    console.log('Endpoint:', `${endpoint}/sms/TransmitSMS`);
    console.log('Payload:', JSON.stringify(body, null, 2));
    console.log('--------------------------');

    try {
      const response = await axios.post(`${endpoint}/sms/TransmitSMS`, body, {
        headers,
      });
      console.log('SMS Sent Successfully:', response.data);

      // Try to find account by phone if accountId not provided
      let finalAccountId = accountId;
      if (!finalAccountId) {
        const account = await this.accountRepo.findOne({
          where: { phone1: phone },
        });
        if (account) {
          finalAccountId = account.id;
        }
      }

      // Save SMS report to database (similar to bulk SMS)
      await this.smsLogRepo.save({
        connection_id: connectionId,
        account_id: finalAccountId,
        phone: phone,
        text: text,
        payload: body,
        response: response.data,
        status: 'sent',
        scheduled: false,
        scheduledAt: undefined,
        userId: user.id,
      });

      return {
        message: 'SMS sent successfully.',
        response: response.data,
      };
    } catch (error: any) {
      console.error('SMS Send Failed:', error.response?.data || error.message);
      throw new BadRequestException({
        message: 'Failed to send SMS.',
        error: error.response?.data || error.message,
      });
    }
  }

  private toCamelCase(str: string) {
    return str.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
  }
  /** 🔐 Generate Sayqal MD5 token */
  private generateMd5Token(
    method: string,
    username: string,
    secretKey: string,
    utime: number,
  ): string {
    const text = `${method} ${username} ${secretKey} ${utime}`;
    return crypto.createHash('md5').update(text).digest('hex');
  }

  async testSmsReport() {
    const username = 'ooocollpro';
    const secretKey = '16cbf6b0b93c5922808b2b7fa9926865';
    const phone = '998933838833';
    const utime = Math.floor(Date.now() / 1000);

    const token = this.generateMd5Token('DetalSMS', username, secretKey, utime);

    // 🔹 Expand to 2-day window
    const now = new Date();

    const body = { utime, username, phone, now };
    const headers = {
      'Content-Type': 'application/json',
      'X-Access-Token': token,
    };

    try {
      const res = await axios.post(
        `https://routee.sayqal.uz/sms/DetalSMS`,
        body,
        { headers },
      );
      console.log(' SMS Report:', res.data);
      return res.data;
    } catch (error: any) {
      console.error(
        ' SMS Report failed:',
        error.response?.data || error.message,
      );
      throw new Error(error.response?.data || 'SMS Report failed');
    }
  }

  async testSmsStatus() {
    const transactionid = '2467283763';
    const smsid = '090ffe4e-82d3-4d79-a9ce-e299b2b6af31';
    const utime = Math.floor(Date.now() / 1000);
    const username = 'ooocollpro';
    const secretKey = '16cbf6b0b93c5922808b2b7fa9926865';
    const phone = '998933838833';
    // Generate MD5 token per docs
    const token = this.generateMd5Token(
      'StatusSMS',
      username,
      secretKey,
      utime,
    );

    const body = {
      utime,
      username: username,
      transactionid,
      smsid,
    };

    const headers = {
      'Content-Type': 'application/json',
      'X-Access-Token': token,
    };

    try {
      const response = await axios.post(
        `https://routee.sayqal.uz/sms/StatusSMS`,
        body,
        { headers },
      );
      console.log('📦 SMS Status Response:', response.data);

      // Optional: Map status code to readable text

      return {
        smsid,
        transactionid,
        statusCode: response.data.status,
      };
    } catch (error: any) {
      console.error(
        '❌ Status check failed:',
        error.response?.data || error.message,
      );
      throw new Error(error.response?.data || 'Status check failed');
    }
  }

  //   async getReport() {
  // const username = 'ooocollpro';
  // const secretKey = '16cbf6b0b93c5922808b2b7fa9926865';
  // const phone = '998933838833';
  // const utime = Math.floor(Date.now() / 1000);

  // const token = this.generateMd5Token('DetalSMS', username, secretKey, utime);

  // // 🔹 Expand to 2-day window
  // const now = new Date();
  // const datebegin = '1970-01-01 00:00:00'; // lifetime start
  // const dateend = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${
  //   String(now.getDate()).padStart(2, '0')
  // } ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(
  //   now.getSeconds(),
  // ).padStart(2, '0')}`;

  // const body = { utime, username, phone,now, datebegin, dateend };
  // const headers = { 'Content-Type': 'application/json', 'X-Access-Token': token };

  // try {
  //   const res = await axios.post(`https://routee.sayqal.uz/sms/DetalSMS`, body, { headers });
  //   console.log(' SMS Report:', res.data);
  //   return res.data;
  // } catch (error: any) {
  //   console.error(' SMS Report failed:', error.response?.data || error.message);
  //   throw new Error(error.response?.data || 'SMS Report failed');
  // }
async getReport(fromDate?: string, toDate?: string) {
  try {

    const query = this.smsLogRepo
      .createQueryBuilder('sms')
      .leftJoinAndSelect('sms.user', 'user')
      .leftJoinAndSelect('sms.account', 'account')
      .leftJoinAndSelect('account.client', 'client')
      .leftJoinAndSelect('account.agent', 'agent')
      .orderBy('sms.created_at', 'DESC');


    const summaryQuery = this.smsLogRepo
      .createQueryBuilder('sms')
      .select('COUNT(*)', 'totalSent')
      .addSelect(`COUNT(CASE WHEN LOWER(sms.status) = 'sent' THEN 1 END)`, 'delivered')
      .addSelect(`COUNT(CASE WHEN LOWER(sms.status) != 'sent' THEN 1 END)`, 'failed');



    if (fromDate && toDate) {

      query.andWhere('sms.created_at BETWEEN :from AND :to', {
        from: new Date(fromDate),
        to: new Date(toDate),
      });

      summaryQuery.andWhere('sms.created_at BETWEEN :from AND :to', {
        from: new Date(fromDate),
        to: new Date(toDate),
      });

    }
    else if (fromDate) {

      query.andWhere('sms.created_at >= :from', {
        from: new Date(fromDate),
      });

      summaryQuery.andWhere('sms.created_at >= :from', {
        from: new Date(fromDate),
      });

    }
    else if (toDate) {

      query.andWhere('sms.created_at <= :to', {
        to: new Date(toDate),
      });

      summaryQuery.andWhere('sms.created_at <= :to', {
        to: new Date(toDate),
      });

    }


    // Execute queries
    const messages = await query.getMany();

    const summary = await summaryQuery.getRawOne();


    const totalSent = Number(summary.totalSent) || 0;
    const delivered = Number(summary.delivered) || 0;
    const failed = Number(summary.failed) || 0;

    const successRate =
      totalSent > 0
        ? ((delivered / totalSent) * 100).toFixed(1) + '%'
        : '0%';


    return {
      success: true,
      data: {
        totalSent,
        delivered,
        failed,
        successRate,
        messages,
      },
    };

  } catch (error) {

    console.error(error);

    return {
      success: false,
      message: 'Failed to fetch SMS report',
    };

  }
}


}
