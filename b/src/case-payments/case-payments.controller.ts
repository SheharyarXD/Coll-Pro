import {
  Controller,
  Post,
  Get,
  Patch,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { CasePaymentsService } from './case-payments.service';
import { CreateCasePaymentDto } from './dto/create-case-payment.dto';
import { UpdateCasePaymentStatusDto } from './dto/update-case-payment-status.dto';

@ApiTags('Case Payments')
@Controller()
export class CasePaymentsController {
  constructor(private readonly service: CasePaymentsService) {}

  // Add payment
  @Post('cases/:caseId/payments')
  @ApiOperation({ summary: 'Add payment to a case' })
  @ApiParam({ name: 'caseId', example: 8259 })
  @ApiResponse({ status: 201, description: 'Payment created successfully' })
  addPayment(
    @Param('caseId', ParseIntPipe) caseId: number,
    @Body() dto: CreateCasePaymentDto,
  ) {
    return this.service.addPayment(caseId, dto);
  }

  // Get payments by case
  @Get('cases/:caseId/payments')
  @ApiOperation({ summary: 'Get payment history for a case' })
  @ApiParam({ name: 'caseId', example: 8259 })
  getCasePayments(@Param('caseId', ParseIntPipe) caseId: number) {
    return this.service.getPaymentsByCase(caseId);
  }

  // Approve payment
  @Patch('payments/:id/approve')
  @ApiOperation({ summary: 'Approve a payment' })
  @ApiParam({ name: 'id', example: 12 })
  approve(@Param('id', ParseIntPipe) id: number) {
    return this.service.approvePayment(id);
  }

  // Reject payment
  @Patch('payments/:id/reject')
  @ApiOperation({ summary: 'Reject a payment' })
  @ApiParam({ name: 'id', example: 12 })
  reject(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCasePaymentStatusDto,
  ) {
    return this.service.rejectPayment(id, dto.rejectionReason);
  }
}
