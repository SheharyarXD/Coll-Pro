import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AppService } from './app.service';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { AccountService } from './account/account.service';
import { PinoLogger } from 'nestjs-pino';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { QueueService } from './queue/queue.service';
import { AppGateway } from './app.gateway';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly accountService: AccountService,
    private readonly logger: PinoLogger,
    private readonly queueService: QueueService,
    private readonly appGateway: AppGateway,
  ) {
    this.logger.setContext(AppController.name);
  }

  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get Dashboard Data' })
  @ApiResponse({ status: 200, description: 'Return Dashboard Data.' })
  @Get()
  async dashboard(@Query() query: Record<any, any>) {
    // this.logger.error({id:1},'dashboard called');
    // this.appGateway.broadcast('batch_import_completed', { batchId: '344' });
    return await this.accountService.dashboard(query);
  }

  @ApiOperation({ summary: 'Test direct WebSocket emit from API' })
  @ApiResponse({
    status: 200,
    description: 'Emits a WebSocket event directly.',
  })
  @Get('/test/ws-event')
  async testWsEvent(@Query() query: { event?: string; message?: string }) {
    const event = query.event || 'test_ws_event';
    const payload = {
      message: query.message || 'Hello from API direct emit',
      ts: new Date().toISOString(),
    };
    this.appGateway.broadcast(event, payload);
    return { ok: true, event, payload };
  }

  @ApiOperation({ summary: 'Test queue -> gateway event flow' })
  @ApiResponse({
    status: 200,
    description: 'Enqueues a gateway event to be emitted by the API process.',
  })
  @Get('/test/queue-event')
  async testQueueEvent(@Query() query: { event?: string; message?: string }) {
    const event = query.event || 'test_queue_event';
    const payload = {
      message: query.message || 'Hello from queue event',
      ts: new Date().toISOString(),
    };
    await this.queueService.triggerEvent(event, payload);
    return { ok: true, event, payload };
  }
}
