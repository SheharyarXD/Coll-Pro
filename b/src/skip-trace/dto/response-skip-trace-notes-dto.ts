import { Expose, Transform, plainToClass } from 'class-transformer';
import { SkipTraceNotes } from '../entities/skip-trace-notes.entity';

export class SkipTraceNotesResponseDto {
  @Expose()
  id: number;

  @Expose()
  title: string | null;

  @Expose()
  content: string | null;

  @Expose()
  type: string;

  @Expose()
  priority: string | null;

  // -------------------------------
  //  User (requested_by)
  // -------------------------------
  @Expose()
  @Transform(({ obj }: { obj: SkipTraceNotes }) =>
    obj.createdBy ? obj.createdBy['name'] : '',
  )
  createdBy: string;

  // ------------------------------
  // Timestamps
  // -------------------------------
  @Expose()
  createdAt: Date;
  // -------------------------------
  // Factory
  // -------------------------------
  static toResponse(skipTraceNote: SkipTraceNotes): SkipTraceNotesResponseDto {
    return plainToClass(SkipTraceNotesResponseDto, skipTraceNote, {
      excludeExtraneousValues: true,
    });
  }

  static toCollection(
    skipTraceNotes: SkipTraceNotes[],
  ): SkipTraceNotesResponseDto[] {
    return skipTraceNotes.map((st) => this.toResponse(st));
  }
}
