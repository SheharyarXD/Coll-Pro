import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { SmsService } from './sayqal-sms.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('sms')
export class SmsController {
  constructor(private readonly smsService: SmsService) {}

  /** 🔹 Send Bulk SMS */
  // @Post('send')
  // async sendBulkSms(@Body() body: any) {
  //   return this.smsService.sendBulkSms(body);
  // }

  @UseGuards(JwtAuthGuard)
@Post('send')
async sendBulkSms(@Body() body: any, @Request() req) {
  return this.smsService.sendBulkSms(body, req.user);  // Pass user from request
}

@UseGuards(JwtAuthGuard)
@Post('send-single')
async sendSingle(@Body() dto: { phone: string; text: string; accountId?: number; connectionId?: number }, @Request() req) {
  return this.smsService.sendSingleSms(dto, req.user);  // Pass user from request
}
//   @Get('test-report')
// async getSmsReport() {
//   return this.smsService.testSmsReport();
// }
 @Get('status-test')
  async getStatus() {
    return this.smsService.testSmsStatus();
  }
//   @Post('send-single')
// async sendSingle(@Body() dto: { phone: string; text: string; accountId?: number; connectionId?: number }) {
//   return this.smsService.sendSingleSms(dto);
// }
@Post('report')
async getSmsReport() {
  const report = await this.smsService.getReport();
  return report;
}

}
