import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { PaymentResource } from '../resources/payment.resource';
import { Payment } from './entities/payment.entity';
import { FindOptionsWhere } from 'typeorm';

@Controller()
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post()
  create(@Body() createPaymentDto: CreatePaymentDto) {
    const { accountId, ..._ } = createPaymentDto;
    const data = {
      ..._,
      account: { id: accountId },
    };
    return this.paymentService.create(data);
  }

  @Get()
  async findAll(@Query() query: FindOptionsWhere<Payment>) {
    const payments: Payment[] = await this.paymentService.findAll(query);
    return PaymentResource.toCollection(payments);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const payment = await this.paymentService.findOne(+id);
    if (!payment) {
      throw new Error('Payment not found');
    }
    return PaymentResource.toResponse(payment);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updatePaymentDto: UpdatePaymentDto,
  ) {
    const updatedPayment = await this.paymentService.update(
      +id,
      updatePaymentDto,
    );
    return PaymentResource.toResponse(updatedPayment);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.paymentService.remove(+id);
  }
}
