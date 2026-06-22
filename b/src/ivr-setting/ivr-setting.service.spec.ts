import { Test, TestingModule } from '@nestjs/testing';
import { IvrSettingService } from './ivr-setting.service';

describe('IvrSettingService', () => {
  let service: IvrSettingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [IvrSettingService],
    }).compile();

    service = module.get<IvrSettingService>(IvrSettingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
