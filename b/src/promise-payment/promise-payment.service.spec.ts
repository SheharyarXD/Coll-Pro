import { Test, TestingModule } from '@nestjs/testing';
import { PromisePaymentService } from './promise-payment.service';

describe('PromisePaymentService', () => {
  let service: PromisePaymentService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PromisePaymentService],
    }).compile();

    service = module.get<PromisePaymentService>(PromisePaymentService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
