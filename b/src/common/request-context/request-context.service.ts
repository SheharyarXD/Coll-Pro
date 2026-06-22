import { Injectable, Scope } from '@nestjs/common';
import { User } from '../../user/entities/user.entity';

@Injectable({ scope: Scope.REQUEST })
export class RequestContextService {
  user: User | null = null;
  userId: number | null = null;

  setUser(user: User) {
    this.user = user;
  }

  getUser<T = User>(): T | null {
    return this.user as T;
  }

  setUserId(userId: number) {
    this.userId = userId;
  }

  getUserId<T = number>(): T | null {
    return this.userId as T;
  }
}
