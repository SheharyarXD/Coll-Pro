import { Module } from '@nestjs/common';
import { CampaignService } from './campaign.service';
import { CampaignController } from './campaign.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Campaign } from './entities/campaign.entity';
import { CampaignItems } from './entities/campaign-items.entity';
import { ViciDialModule } from '../vici-dial/vici-dial.module';
import { BatchModule } from '../batch/batch.module';
import { AccountModule } from '../account/account.module';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Campaign, CampaignItems]),
    ViciDialModule,
    BatchModule,
    AccountModule,
    UserModule,
  ],
  controllers: [CampaignController],
  providers: [CampaignService],
  exports: [CampaignService, TypeOrmModule],
})
export class CampaignModule {}
