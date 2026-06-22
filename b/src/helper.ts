export function makeCampaignId(
  campaignId: number,
  prefix: string = 'UZ',
): string {
  const paddedId = String(campaignId).padStart(2, '0');
  return paddedId.length < 7 ? prefix + paddedId : paddedId;
}

export function parseNumber(value: any): number {
  if (value == null) return 0;
  if (typeof value === 'number') return value;
  return Number(String(value).replace(/,/g, '')) || 0;
}
export function IsManager(req) {
  const user = req.user;
  if (user.role.level === 2) {
    return true;
  }
  return false;
}
export function IsAdmin(req) {
  const user = req.user;
  if (user.role.level === 1) {
    return true;
  }
  return false;
}
