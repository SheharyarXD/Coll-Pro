import { ContactNumber } from '../contact-number/entities/contact-number.entity';
import { DeepPartial } from 'typeorm';

export class ContactNumberResource {
  static toResponse(contactNumber: DeepPartial<ContactNumber>): any {
    return {
      id: contactNumber.id,
      number: contactNumber.number,
      type: contactNumber.type,
      isPrimary: contactNumber.isPrimary,
      isVerified: contactNumber.isVerified,
    };
  }

  static toCollection(contactNumbers: ContactNumber[]): any {
    return contactNumbers.map((contactNumber) =>
      this.toResponse(contactNumber),
    );
  }
}
