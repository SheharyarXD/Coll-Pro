export enum CampaignStatusEnum {
  pending = 0,
  active = 1,
  paused = 2,
  completed = 3,
  // archived = 4,
}
export const CampaignStatusLabels: Record<CampaignStatusEnum, string> = {
  [CampaignStatusEnum.pending]: 'pending',
  [CampaignStatusEnum.active]: 'active',
  [CampaignStatusEnum.paused]: 'paused',
  [CampaignStatusEnum.completed]: 'completed',
  // [CampaignStatusEnum.archived]: 'archived',
};

export function getCampaignStatusEnum(
  key: keyof typeof CampaignStatusEnum,
): CampaignStatusEnum {
  return CampaignStatusEnum[key];
}
export function getCampaignStatusLabel(status: CampaignStatusEnum): string {
  return CampaignStatusLabels[status];
}
