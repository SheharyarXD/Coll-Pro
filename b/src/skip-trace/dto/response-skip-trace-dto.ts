import { Expose, Transform, plainToClass } from 'class-transformer';
import { SkipTrace } from '../entities/skip-trace.entity';
import { SkipTraceNotesResponseDto } from './response-skip-trace-notes-dto';

export class SkipTraceResponseDto {
  @Expose()
  id: number;

  @Expose()
  originalPhone: string | null;

  @Expose()
  currentPhone: string | null;

  @Expose()
  status: string;

  @Expose()
  traceProgress: number | null;

  @Expose()
  traceStartTime: string | null;

  @Expose()
  attemptCount: number;

  // -------------------------------
  //  User (requested_by)
  // -------------------------------
  @Expose()
  @Transform(({ obj }: { obj: SkipTrace }) =>
    obj.requestedBy ? obj.requestedBy['name'] : '',
  )
  requestedBy: string;

  // -------------------------------
  //  Account details
  // -------------------------------
  @Expose()
  @Transform(({ obj }: { obj: SkipTrace }) => obj.account?.address)
  address: string | null;

  @Expose()
  @Transform(({ obj }: { obj: SkipTrace }) => obj.account?.email)
  email: string | null;

  @Expose()
  notes: string | null;
  // -------------------------------
  //  Notes (SkipTraceNotes[])
  // -------------------------------
  // @Expose()
  // @Transform(({ obj }: { obj: SkipTrace }) =>
  //   SkipTraceNotesResponseDto.toCollection(obj.notes || []),
  // )
  // skipTraceNotes: SkipTraceNotesResponseDto[];

  // -------------------------------
  // Timestamps
  // -------------------------------
  @Expose()
  createdAt: Date;

  @Expose({ name: 'updatedAt' })
  lastUpdate: Date;

  @Expose()
  accountId: number;

  // -------------------------------
  // Factory
  // -------------------------------
  static toResponse(skipTrace: SkipTrace): SkipTraceResponseDto {
    return plainToClass(SkipTraceResponseDto, skipTrace, {
      excludeExtraneousValues: true,
    });
  }

  static toCollection(skipTrace: SkipTrace[]): SkipTraceResponseDto[] {
    return skipTrace.map((st) => this.toResponse(st));
  }
}
