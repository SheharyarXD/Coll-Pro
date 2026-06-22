import { Test, TestingModule } from '@nestjs/testing';
import { SkipTraceController } from './skip-trace.controller';
import { SkipTraceService } from './skip-trace.service';

describe('SkipTraceController', () => {
  let controller: SkipTraceController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SkipTraceController],
      providers: [SkipTraceService],
    }).compile();

    controller = module.get<SkipTraceController>(SkipTraceController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
