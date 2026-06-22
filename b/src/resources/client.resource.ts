import { Client } from '../client/entities/client.entity';

export class ClientResource {
  static toResponse(client: Client): any {
    const {
      id,
      name,
      code,
      industry,
      contactPerson,
      contactPhone,
      contactEmail,
      isActive,
      createdAt,
      updatedAt,
      description,
      address,
      city,
      state,
      zip,
      country,
    } = client;
    return {
      id: id,
      clientName: name,
      clientCode: code,
      clientIndustry: industry,
      clientContactPerson: contactPerson,
      clientContactEmail: contactEmail,
      clientContactPhone: contactPhone,
      clientActive: isActive,
      createdDate: createdAt,
      lastModified: updatedAt,
      description: description,
      address: address,
      city: city,
      state: state,
      zipCode: zip,
      country: country,
      userId: client?.user?.id || null,
    };
  }
  static toCollection(clients: Client[]): any[] {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return clients.map((client) => this.toResponse(client));
  }
}
