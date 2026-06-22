import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { RequestContextService } from './request-context.service';
import { RequestContextStore } from './request-context.store';

@Injectable()
export class RequestContextInterceptor implements NestInterceptor {
  constructor(private readonly ctx: RequestContextService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();

    // ✅ at this point guards already ran, so req.user exists
    this.ctx.setUser(req.user ?? null);
    this.ctx.setUserId(req.user?.id ?? null);
    RequestContextStore.set({ userId: req.user?.id ?? null });
    return next.handle();
  }
}
