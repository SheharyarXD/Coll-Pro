import { Injectable } from '@nestjs/common';
import { ApiService } from '../api/api.service';
import { Campaign } from '../campaign/entities/campaign.entity';
import { CampaignItems } from '../campaign/entities/campaign-items.entity';
import { PinoLogger } from 'nestjs-pino';
import * as process from 'node:process';

export interface ViciRes {
  status: string;
  campaign_id?: string;
  list_id?: number;
  detail?: [];
  message?: string;
}

@Injectable()
export class ViciDialService {
  private URL: string = `${process.env.VICIDIALER_URL}/api`;
  // 'http://92.63.206.213:8000/api';

  constructor(
    private readonly apiService: ApiService,
    private readonly logger: PinoLogger,
  ) {
    this.logger.setContext(ViciDialService.name);
  }

  async create(campaign: Campaign): Promise<ViciRes> {
    const campaignRes: ViciRes = await this.createCampaign(campaign);
    console.log('campaignRes', campaignRes);
    if (campaignRes?.status === 'success') {
      const listRes: ViciRes = await this.createList(campaign);
      console.log('listRes', listRes);
      if (listRes?.status === 'success') {
        const agentRes: ViciRes = await this.createAgent(campaign);
        console.log('agentRes', agentRes);
        if (agentRes?.status === 'success' && listRes?.list_id) {
          return await this.addNumber(listRes.list_id, campaign.items);
        }
      }
    }
    return { status: 'false' };
  }

  async createCampaign(campaign: Campaign): Promise<ViciRes> {
    const payload = {
      campaign_id: String(campaign.id),
      campaign_name: campaign.name,
      dial_method: 'ADAPT_HARD_LIMIT',
      adaptive_intensity: campaign.maxCall,
      auto_dial_level: campaign.ratio,
    };
    // this.logger.error(
    //   { error: false, endpoint: `test`, payload },
    //   'createCampaign',
    // );
    try {
      const response = await this.apiService.post(
        `${this.URL}/campaigns`,
        payload,
      );
      return response;
    } catch (e) {
      this.logger.error(
        { error: e, endpoint: `${this.URL}/campaigns`, payload },
        'createCampaign failed',
      );
      return { status: 'failed', message: e?.message || 'Unknown error' };
    }
  }

  async createList(campaign: Campaign): Promise<ViciRes> {
    const payload = {
      campaign_id: campaign.id,
      list_name: campaign.name,
      active: 'Y',
      list_id: campaign.id,
    };
    try {
      const response = await this.apiService.post(`${this.URL}/lists`, payload);
      return response;
    } catch (e) {
      this.logger.error(
        { error: e, endpoint: `${this.URL}/lists`, payload },
        'createList failed',
      );
      return { status: 'failed', message: e?.message || 'Unknown error' };
    }
  }

  async createAgent(campaign: Campaign): Promise<ViciRes> {
    try {
      let agentRes: ViciRes = { status: 'failed' };
      for (const agent of campaign.users) {
        agentRes = await this.apiService.post(
          `${this.URL}/campaigns/${campaign.id}/agents`,
          {
            agent_id: `${agent.ext}`,
            user_name: this.cleanName(agent.name),
          },
        );
      }
      return agentRes;
    } catch (e: any) {
      this.logger.error(
        {
          error: e,
          endpoint: `${this.URL}/campaigns/${campaign.id}/agents`,
          payload: campaign,
        },
        'createAgent',
      );
      return { status: 'failed', message: e?.message || 'Unknown error' };
    }
  }

  async addNumber(
    listId: number,
    campaignItems: CampaignItems[],
  ): Promise<ViciRes> {
    const numbers = campaignItems.map((item) => ({
      phone_number: String(item.number),
      phone_code: '1',
      list_id: String(listId),
      first_name: this.cleanName(item.account.fullName.split(' ')[0]),
      last_name: this.cleanName(item.account.fullName.split(' ')[1] || ''),
      dnc_check: 'N',
      source_id: String(item.id),
    }));
    // this.logger.error(
    //   {
    //     error: false,
    //     endpoint: `${this.URL}/leads/batch`,
    //     numbers,
    //   },
    //   'addNumber payloads',
    // );
    try {
      return await this.apiService.post(`${this.URL}/leads/batch`, numbers);
    } catch (e: any) {
      this.logger.error(
        { error: e, endpoint: `${this.URL}/leads/batch`, numbers },
        'addNumber failed',
      );
      return { status: 'failed', message: e?.message || 'Unknown error' };
    }
  }
  private cleanName(name: string) {
    return (name || '')
      .replace(/['"]/g, '') // remove ' and "
      .replace(/[^a-zA-Z0-9\s]/g, '') // remove special chars
      .replace(/\s+/g, ' ') // normalize spaces
      .trim();
  }
}
