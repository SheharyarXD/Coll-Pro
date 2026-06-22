import { Test, TestingModule } from '@nestjs/testing';
import { ViciDialService } from './vici-dial.service';

describe('ViciDialService', () => {
  let service: ViciDialService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ViciDialService],
    }).compile();

    service = module.get<ViciDialService>(ViciDialService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
