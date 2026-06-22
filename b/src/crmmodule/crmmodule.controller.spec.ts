import { Test, TestingModule } from '@nestjs/testing';
import { CrmmoduleController } from './crmmodule.controller';
import { CrmmoduleService } from './crmmodule.service';

describe('CrmmoduleController', () => {
  let controller: CrmmoduleController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CrmmoduleController],
      providers: [CrmmoduleService],
    }).compile();

    controller = module.get<CrmmoduleController>(CrmmoduleController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
