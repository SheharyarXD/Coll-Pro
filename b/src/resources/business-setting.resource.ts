import { DeepPartial } from 'typeorm';
import { BusinessSetting } from '../business-setting/entities/business-setting.entity';
export interface Setting {
  auto_assign_default_branch?: boolean;
  show_branch_in_user_list?: boolean;
  required_branch_for_user?: boolean;
}
export class BusinessSettingResource {
  static toResponse(
    setting: DeepPartial<BusinessSetting>,
  ): Record<string, any> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    return { [setting.name!]: setting.value };
  }
  static toCollection(settings: BusinessSetting[]): Record<string, any> {
    return settings.reduce(
      (acc, setting) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        acc[setting.name] = setting.value;
        return acc;
      },
      {} as Record<string, any>,
    );
  }
}
