import { Test, TestingModule } from '@nestjs/testing';
import { ContactNumberController } from './contact-number.controller';
import { ContactNumberService } from './contact-number.service';

describe('ContactNumberController', () => {
  let controller: ContactNumberController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ContactNumberController],
      providers: [ContactNumberService],
    }).compile();

    controller = module.get<ContactNumberController>(ContactNumberController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
