export enum PriorityEnum {
  low = 1,
  medium = 2,
  high = 3,
}

export const PriorityLabels: Record<PriorityEnum, string> = {
  [PriorityEnum.low]: 'low',
  [PriorityEnum.medium]: 'medium',
  [PriorityEnum.high]: 'high',
};

export function getPriorityEnum(key: keyof typeof PriorityEnum): PriorityEnum {
  return PriorityEnum[key];
}

export function getPriorityLabel(priority: PriorityEnum): string {
  return PriorityLabels[priority];
}
