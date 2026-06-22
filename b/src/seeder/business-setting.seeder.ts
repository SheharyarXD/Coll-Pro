import { DataSource } from 'typeorm';
import { BusinessSetting } from '../business-setting/entities/business-setting.entity';

export async function seedBusinessSetting(dataSource: DataSource) {
  const settingRepository = dataSource.getRepository(BusinessSetting);

  const settings = [
    {
      name: 'auto_assign_default_branch',
      value: false,
    },
    {
      name: 'show_branch_in_user_list',
      value: true,
    },
    {
      name: 'required_branch_for_user',
      value: true,
    },
  ];

  for (const setting of settings) {
    const existingSetting = await settingRepository.findOne({
      where: { name: setting.name },
    });

    if (existingSetting) {
      existingSetting.value = setting.value;
      await settingRepository.update(existingSetting.id, existingSetting);
    } else {
      await settingRepository.save(setting);
    }
  }

  console.log('✅ Business Setting seeded!');
}
