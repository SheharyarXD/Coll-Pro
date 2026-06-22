import { Expose, Transform, plainToClass } from 'class-transformer';
import { Case } from '../entities/case.entity';

export class CaseResponseDto {
  @Expose()
  id: number;

  @Expose()
  @Transform(({ obj }: { obj: Case }) => {
    const totalDebt = obj.account?.totalDebt || '0';
    return parseFloat(totalDebt.toString());
  })
  originalAmount: number;

  @Expose()
  currentBalance: number;

  @Expose()
  daysPastDue: number;

  @Expose()
  lastPaymentDate: Date;

  @Expose()
  collectionStage: string;

  @Expose()
  priority: string;

  @Expose()
  @Transform(({ obj }: { obj: Case }) => ({
    id: obj.status?.id || null,
    code: obj.status?.code || '',
    description: obj.status?.description || '',
    color: obj.status?.color || '#000000',
  }))
  status: {
    id: number | null;
    code: string;
    description: string;
    color: string;
  };

  @Expose()
  nextAction: string;

  @Expose()
  nextActionDate: Date;

  @Expose()
  contactAttempts: number;

  @Expose()
  lastContactDate: Date | null;

  @Expose()
  notes: string;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;

  // Transformed fields from relations
  @Expose()
  @Transform(({ obj }: { obj: Case }) => obj.account?.fullName || '')
  debtorName: string;

  @Expose()
  @Transform(
    ({ obj }: { obj: Case }) => obj.account?.passportInfo?.toString() || '',
  )
  debtorId: string;

  @Expose()
  @Transform(({ obj }: { obj: Case }) => obj.account?.pinfl || '')
  pinfl: string;

  @Expose()
  @Transform(({ obj }: { obj: Case }) => obj.account?.contractNumber || '')
  accountNumber: string;

  @Expose()
  @Transform(
    ({ obj }: { obj: Case }) =>
      obj.account?.phone1 || obj.account?.phone2 || '',
  )
  debtorPhone: string;

  @Expose()
  @Transform(({ obj }: { obj: Case }) => obj.agent?.name || '')
  assignedCollector: string;

  //other fields

  @Expose()
  @Transform(({ obj }: { obj: Case }) => obj.account?.email || '')
  debtorEmail: string;

  @Expose()
  @Transform(({ obj }: { obj: Case }) => obj.account?.address || '')
  debtorAddress: string;

  @Expose()
  @Transform(({ obj }: { obj: Case }) => obj.account?.id ?? null)
  accountId: number | null;

  @Expose()
  @Transform(({ obj }: { obj: Case }) =>
    parseFloat((obj.account?.totalDebt || '0').toString()),
  )
  totalAmountDue: number;

  @Expose()
  @Transform(({ obj }: { obj: Case }) => {
    const totalDebt = parseFloat((obj.account?.totalDebt || '0').toString());
    const overdueDebt = parseFloat((obj.account?.overdueDebt || 0).toString());
    return totalDebt - overdueDebt;
  })
  penaltyAmount: number;

  @Expose()
  @Transform(({ obj }: { obj: Case }) => ({
    name: obj.account?.additionalContacts || '',
    phone: obj.account?.additionalContactPhone || '',
  }))
  alternativeContacts: { name: string; phone: string };

  @Expose()
  @Transform(({ obj }: { obj: Case }) =>
    parseInt(obj.account?.daysOverdue || '0'),
  )
  daysOverdue: number;

  @Expose()
  @Transform(({ obj }: { obj: Case }) => obj.account?.sourceOfDebt || '')
  sourceOfDebt: string;

  @Expose()
  @Transform(({ obj }: { obj: Case }) => obj.account?.region || '')
  region: string;

  @Expose()
  @Transform(({ obj }: { obj: Case }) => obj.agent?.id || null)
  assignedCollectorId: number;

  @Expose()
  @Transform(({ obj }: { obj: Case }) => obj.agent?.ext || '')
  assignedCollectorExt: string;

  @Expose()
  @Transform(({ obj }: { obj: Case }) => obj.agent?.liveStatus || '')
  assignedCollectorStatus: string;

  static toResponse(caseEntity: Case): CaseResponseDto {
    return plainToClass(CaseResponseDto, caseEntity, {
      excludeExtraneousValues: true,
    });
  }
}
