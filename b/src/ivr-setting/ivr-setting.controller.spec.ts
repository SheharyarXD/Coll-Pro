import { Test, TestingModule } from '@nestjs/testing';
import { IvrSettingController } from './ivr-setting.controller';
import { IvrSettingService } from './ivr-setting.service';

describe('IvrSettingController', () => {
  let controller: IvrSettingController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [IvrSettingController],
      providers: [IvrSettingService],
    }).compile();

    controller = module.get<IvrSettingController>(IvrSettingController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
