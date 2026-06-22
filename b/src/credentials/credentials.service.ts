import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { ApiCredentials } from './api-credentials.entity';
import { InjectRepository } from '@nestjs/typeorm';
import axios from 'axios';

@Injectable()
export class CredentialsService {
  constructor(
    @InjectRepository(ApiCredentials)
    private readonly credentialRepo: Repository<ApiCredentials>,
  ) {}

  async createCredential(payload: Partial<ApiCredentials>) {
    const cred = this.credentialRepo.create({
      username: payload.username,
      password: payload.password,
      apiUrl: payload.apiUrl || 'https://web.cyber-net.uz/index.php/dashboard?task=api.json',
      description: payload.description,
    });
    return this.credentialRepo.save(cred);
  }

  async getAllCredentials() {
    return this.credentialRepo.find();
  }

  async getCredentialById(id: number) {
    const cred = await this.credentialRepo.findOne({ where: { id }});
    if (!cred) throw new NotFoundException('Credential not found');
    return cred;
  }

  async deleteCredential(id: number) {
    const result = await this.credentialRepo.delete(id);
    return result;
  }

  // Calls Virtual Operator API using stored credentials.
  // requestType: 'create' | 'delete' | 'delete_phone_number' | 'status' | 'details'
  async callVirtualOperator(credentialId: number, requestType: string, data: any[]) {
    const cred = await this.getCredentialById(credentialId);

    const payload = {
      user: cred.username,
      pass: cred.password,
      type: requestType,
      data,
    };

    // For requests that need other properties like start_hour, try, speed, cname etc,
    // the frontend should include them in 'data' or in a wrapper object; here we detect "create"
    // and if the user passes an extra wrapper we merge.
    // Use axios to POST JSON
    const response = await axios.post(cred.apiUrl, payload, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 30_000,
    });
    return response.data;
  }
}
