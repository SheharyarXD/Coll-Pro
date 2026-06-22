import { DeepPartial } from 'typeorm';
import { Status } from '../status/entities/status.entity';

export interface StatusCode {
  id?: number;
  /**
   * The unique code for the status.
   * @example 'A3', 'ABORT'
   *
   */
  code: string;
  /**
   * A descriptive explanation of the status code.
   * @example 'No Description', 'ABORTED FILES'
   */
  description: string;
  /**
   * A flag associated with the status code, indicating its applicability.
   * @example 'ALL', 'SOME', 'NONE'
   */
  flag: string; // Consider making this a union type if flags are fixed, e.g., 'ALL' | 'SOME' | 'NONE'
  /**
   * Indicates the type of user allowed for this status code.
   */
  typeOfUserAllow?: string[]; // Assuming string for now, could be a union type if types are fixed
  /**
   * The color associated with the status code for UI representation.
   */
  colorStatus?: string; // Assuming string for now, could be a union type or specific color format
}

export class StatusResource {
  static toResponse(status: DeepPartial<Status>): StatusCode {
    const { color: colorStatus, ..._ } = status;
    return <StatusCode>{
      ..._,
      colorStatus,
      typeOfUserAllow: [],
    };
  }

  static toCollection(statuses: Status[]): StatusCode[] {
    return statuses.map((status) => this.toResponse(status));
  }
}
