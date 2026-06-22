import { Injectable, NotFoundException } from '@nestjs/common';
import { Campaign } from './entities/campaign.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, FindOptionsWhere, In, Repository } from 'typeorm';
import { CampaignItems } from './entities/campaign-items.entity';
import { Account } from '../account/entities/account.entity';
import { User } from '../user/entities/user.entity';
import { CampaignTypeEnum } from 'src/Enums/CampaignTypeEnum';
 
@Injectable()
export class CampaignService {
  constructor(
    @InjectRepository(Campaign)
    private readonly campaignRep: Repository<Campaign>,
    @InjectRepository(CampaignItems)
    private readonly campaignItemRep: Repository<CampaignItems>,
    @InjectRepository(User)
    private readonly userRep: Repository<User>,
  ) {}
  async create(campaign: DeepPartial<Campaign>) {
    return await this.campaignRep.save(campaign);
  }

  async findAll(
    where?: FindOptionsWhere<Campaign>,
    relations: string[] = ['items', 'users'],
    page?: number,
    limit?: number,
  ) {
    // no pagination → return all
    if (!page || !limit) {
      return await this.campaignRep.find({
        where: where || {},
        relations,
        order: { id: 'DESC' },
      });
    }

    // paginated
    const [data, total] = await this.campaignRep.findAndCount({
      where: where || {},
      relations,
      order: { id: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findAllCampaignItem(
    where?: FindOptionsWhere<CampaignItems> | FindOptionsWhere<CampaignItems>[],
    relations: string[] = [],
  ) {
    return await this.campaignItemRep.find({
      where: where || {},
      relations: relations,
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number) {
    return await this.campaignRep.findOne({
      where: { id },
      relations: ['items.account', 'users'],
    });
  }
  async findOneCampaignItem(
    where: FindOptionsWhere<CampaignItems>,
    relations: string[] = [],
  ) {
    return await this.campaignItemRep.findOne({
      where: where,
      relations: relations,
    });
  }
  async syncCampaignAgents(campaignId: number, agentIds: string[]) {
    const campaign = await this.campaignRep.findOne({
      where: { id: campaignId },
      relations: ['users'],
    });

    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }

    campaign.users = await this.userRep.findBy({
      id: In(agentIds),
    });

    await this.campaignRep.save(campaign);
    return campaign;
  }

  async update(id: number, updateCampaignDto: DeepPartial<Campaign>) {
    const campaign = await this.campaignRep.findOne({ where: { id } });
    if (!campaign) throw new Error('User not found');
    const updatedUser = this.campaignRep.merge(campaign, updateCampaignDto);
    return await this.campaignRep.save(updatedUser);
  }
  async updateCampaignItems(
    id: number,
    updateCampaignDto: DeepPartial<CampaignItems>,
  ) {
    const campaign = await this.campaignItemRep.findOne({ where: { id } });
    if (!campaign) return null;
    const updatedUser = this.campaignItemRep.merge(campaign, updateCampaignDto);
    return await this.campaignItemRep.save(updatedUser);
  }
  async updateCampaignItemsBulk(items: DeepPartial<CampaignItems>[]) {
    if (!items.length) return [];
    // Merge and save all items in one go
    const updatableItems = items.filter((item) => item.id);
    if (!updatableItems.length) return [];
    const updatedItems = updatableItems.map((item) =>
      this.campaignItemRep.create(item),
    );
    return await this.campaignItemRep.save(updatedItems);
  }
  remove(id: number) {
    return `This action removes a #${id} campaign`;
  }

  distributeRecords(accounts: Account[], predictiveSettings) {
      const autoDialerTypes = [
    CampaignTypeEnum.ivr_dialer,
    CampaignTypeEnum.ivr_template,
    CampaignTypeEnum.predictive_dialer,
  ];
   if (autoDialerTypes.includes(predictiveSettings.type)) {

    return accounts.map((account) => ({
      number: Number(account.phone1),
      account: { ...account }, 
    }));

  }
    const { users, strategy, callPerAgent } = predictiveSettings;
    const assignedRecords: Record<any, any>[] = [];
    switch (strategy) {
      case 'round_robin':
        accounts.forEach((account, index) => {
          const collectorIndex = index % users.length;
          const assignedCollector = users[collectorIndex];
          assignedRecords.push({
            number: Number(account.phone1),
            account: { ...account, agent: { id: assignedCollector.id } },
          });
        });
        break;

      case 'load-balanced':
        const recordsPerCollector: number = Math.ceil(
          accounts.length / users.length,
        );
        accounts.forEach((account, index) => {
          const collectorIndex = Math.floor(index / recordsPerCollector);
          const assignedCollector: User =
            users[Math.min(collectorIndex, users.length - 1)];
          assignedRecords.push({
            number: Number(account.phone1),
            account: { ...account, agent: { id: assignedCollector.id } },
          });
        });
        break;

      case 'priority-based':
        // Sort by priority and predictive score
        const sortedRecords: Account[] = [...accounts].sort((a, b) => {
          const priorityWeight = {
            high: 3,
            medium: 2,
            low: 1,
            HIGH: 3,
            MEDIUM: 2,
            LOW: 1,
          };
          const aPriority = priorityWeight[a.priority] * 100 + a.riskScore;
          const bPriority = priorityWeight[b.priority] * 100 + b.riskScore;
          return bPriority - aPriority;
        });

        sortedRecords.forEach((account, index) => {
          const collectorIndex = index % users.length;
          const assignedCollector = users[collectorIndex];
          assignedRecords.push({
            number: Number(account.phone1),
            account: { ...account, agent: { id: assignedCollector.id } },
          });
        });
        break;

      case 'manual':
        // For manual assignment, just assign to first collector for now
        accounts.forEach((account) => {
          assignedRecords.push({
            number: Number(account.phone1),
            account: { ...account, agent: { id: users[0]?.id } },
          });
        });
        break;
    }

    // Apply max records per collector limit
    if (callPerAgent > 0) {
      const collectorCounts: { [key: string]: number } = {};
      return assignedRecords.filter(({ account }) => {
        collectorCounts[account.agent.id] =
          (collectorCounts[account.agent.id] || 0) + 1;
        return collectorCounts[account.agent.id] <= callPerAgent;
      });
    }

    return assignedRecords;
  }
}
