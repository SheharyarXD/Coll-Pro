import { Test, TestingModule } from '@nestjs/testing';
import { BusinessSettingController } from './business-setting.controller';
import { BusinessSettingService } from './business-setting.service';

describe('BusinessSettingController', () => {
  let controller: BusinessSettingController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BusinessSettingController],
      providers: [BusinessSettingService],
    }).compile();

    controller = module.get<BusinessSettingController>(BusinessSettingController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
