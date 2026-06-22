import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response } from 'express';
import { RequestContextStore } from './request-context.store';

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  use(req: Request, _res: Response, next: () => void) {
    const requestIdHeader = req.headers['x-request-id'];
    const requestId =
      typeof requestIdHeader === 'string' ? requestIdHeader : undefined;

    RequestContextStore.run(
      {
        userId: null,
        ip: req.ip,
        userAgent: req.headers['user-agent'],
        method: req.method,
        path: req.originalUrl ?? req.url,
        requestId,
      },
      () => next(),
    );
  }
}
