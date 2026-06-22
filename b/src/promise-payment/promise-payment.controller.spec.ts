import { Test, TestingModule } from '@nestjs/testing';
import { PromisePaymentController } from './promise-payment.controller';
import { PromisePaymentService } from './promise-payment.service';

describe('PromisePaymentController', () => {
  let controller: PromisePaymentController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PromisePaymentController],
      providers: [PromisePaymentService],
    }).compile();

    controller = module.get<PromisePaymentController>(PromisePaymentController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
