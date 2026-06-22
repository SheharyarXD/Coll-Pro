import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { User } from './src/user/entities/user.entity';

@Injectable({ scope: Scope.REQUEST })
export class LocaleService {
  constructor(@Inject(REQUEST) private readonly request: Request) {}

  getLocale(): string {
    return this.request['locale'] || 'en';
  }
  getUser(): User | null {
    return this.request['user'] || null;
  }
}
