import { Campaign } from '../campaign/entities/campaign.entity';
import { getPriorityLabel } from '../Enums/PriorityEnum';
import { getCampaignTypeLabel } from '../Enums/CampaignTypeEnum';

export class CampaignResource {
  static toResponse(campaign: Campaign): any {
    const { items, type, priority, status, ...otherValue } = campaign;
    return {
      ...otherValue,
      totalContacts: items.length,
      contactsRemaining: items.filter((item) => item.status === 0).length,
      successRate: '3e42',
      avgTalkTime: 245,
      priority: getPriorityLabel(priority),
      type: getCampaignTypeLabel(type),
      status: status,
    };
  }
  static toCollection(campaigns: Campaign[]): any[] {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return campaigns.map((campaign) => this.toResponse(campaign));
  }
}
