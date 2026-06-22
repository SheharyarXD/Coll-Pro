import { Payment } from '../payment/entities/payment.entity';

export class PaymentResource {
  static toResponse(payment: Payment): any {
    const { contractNumber: accountNumber, ..._ } = payment;
    return {
      ..._,
      accountNumber,
    };
  }

  static toCollection(payments: Payment[]): any {
    return payments.map((payment) => this.toResponse(payment));
  }
}
