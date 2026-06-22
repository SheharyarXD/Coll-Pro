import { Test, TestingModule } from '@nestjs/testing';
import { SkipTraceService } from './skip-trace.service';

describe('SkipTraceService', () => {
  let service: SkipTraceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SkipTraceService],
    }).compile();

    service = module.get<SkipTraceService>(SkipTraceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
