import { forwardRef, Module } from '@nestjs/common';
import { ViciDialService } from './vici-dial.service';
import { ApiModule } from '../api/api.module';
import { ViciDialController } from './vici-dial.controller';
import { GatewayModule } from '../gateway.module';
import { CampaignModule } from '../campaign/campaign.module';
import { AccountModule } from '../account/account.module';
import { UserModule } from '../user/user.module';
import { PaymentModule } from '../payment/payment.module';

@Module({
  imports: [
    ApiModule,
    GatewayModule,
    forwardRef(() => CampaignModule),
    AccountModule,
    UserModule,
    PaymentModule,
  ],
  controllers: [ViciDialController],
  providers: [ViciDialService],
  exports: [ViciDialService],
})
export class ViciDialModule {}
