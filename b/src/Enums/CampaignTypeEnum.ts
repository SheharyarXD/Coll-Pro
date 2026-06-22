export enum CampaignTypeEnum {
  predictive_dialer = 1,
  ivr_dialer = 2,
  preview_dialer = 3,
  ivr_template=5,
}

export const CampaignTypeLabels: Record<CampaignTypeEnum, string> = {
  [CampaignTypeEnum.predictive_dialer]: 'predictive_dialer',
  [CampaignTypeEnum.ivr_dialer]: 'ivr_dialer',
  [CampaignTypeEnum.preview_dialer]: 'preview_dialer',
  [CampaignTypeEnum.ivr_template]: 'ivr_template',
};
export function getCampaignTypeLabel(campaignType: CampaignTypeEnum): string {
  return CampaignTypeLabels[campaignType];
}
