import { Global, Module, Scope } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { RequestContextService } from './request-context.service';
import { RequestContextInterceptor } from './request-context.interceptor';

@Global()
@Module({
  providers: [
    RequestContextService,
    {
      provide: APP_INTERCEPTOR,
      scope: Scope.REQUEST,
      useFactory: (ctx: RequestContextService) =>
        new RequestContextInterceptor(ctx),
      inject: [RequestContextService],
    },
  ],
  exports: [RequestContextService],
})
export class RequestContextModule {}
