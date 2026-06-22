import { Test, TestingModule } from '@nestjs/testing';
import { CrmmoduleService } from './crmmodule.service';

describe('CrmmoduleService', () => {
  let service: CrmmoduleService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CrmmoduleService],
    }).compile();

    service = module.get<CrmmoduleService>(CrmmoduleService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
