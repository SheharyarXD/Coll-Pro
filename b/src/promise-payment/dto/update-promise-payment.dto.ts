import { PartialType } from '@nestjs/mapped-types';
import { CreatePromisePaymentDto } from './create-promise-payment.dto';

export class UpdatePromisePaymentDto extends PartialType(CreatePromisePaymentDto) {}
