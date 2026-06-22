import { BatchItem } from '../batch/entities/batch_item.entity';

export class BatchItemResource {
  static statusColor = ['red', 'yellow', 'blue', 'white'];
  static priority = ['high', 'medium', 'low'];
  static contactPreference = ['phone', 'email', 'sms', 'letter'];

  static random(min: number = 0, max: number = 4): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  static toResponse(item: any): any {
    return {
      ...item,
      recordNo: item.id,
      account: item.contractNumber,
      name: item.fullName,
      cardNo: item.productModel,
      client: item.clientId,
      batchNo: item.batch?.id,
      newIC: item.passportInfo,
      oldIC: item.passportInfo,
      statusColor: this.statusColor[this.random(0, 3)],
      debtAmount: item.totalDebt,
      priority: this.priority[this.random(0, 2)],
      lastContactDate: item.contractDate,
      nextFollowUpDate: item.nextPaymentDate,
      contactPreference: this.contactPreference[this.random(0, 3)],
      phoneNumber: item.phone1,
      assignedCollector: item.agent?.id || null,
      paymentHistory: item.totalDebt,
      riskScore: this.random(0, 10),
      phoneAvailable: item.phone1 != '' && item.phone1 != null,
      emailAvailable: item.email !== '' && item.email !== null,
      smsAvailable: item.phone1 != '' && item.phone1 != null,
      predictiveScore: this.random(0, 100),
    };
  }

  static toCollection(items: BatchItem[]): any {
    return items.map((item) => this.toResponse(item));
  }
}
