import { Test, TestingModule } from '@nestjs/testing';
import { BusinessSettingService } from './business-setting.service';

describe('BusinessSettingService', () => {
  let service: BusinessSettingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BusinessSettingService],
    }).compile();

    service = module.get<BusinessSettingService>(BusinessSettingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
