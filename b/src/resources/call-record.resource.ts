import { CallRecord } from '../call-record/entities/call-record.entity';
import { AccountResource } from './account.resource';

export class CallRecordResource {
  static toResponse(callRecord: CallRecord): any {
    const { agent, account, campaign, ..._ } = callRecord;
    return {
      ..._,
      agent: agent?.name || 'N/A',
      account: AccountResource.toResponse(account),
    };
  }
  static toCollection(callRecords: CallRecord[]): any[] {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return callRecords.map((callRecord) => this.toResponse(callRecord));
  }
}
