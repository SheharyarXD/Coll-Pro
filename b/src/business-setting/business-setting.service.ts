import { Injectable } from '@nestjs/common';
import { CreateBusinessSettingDto } from './dto/create-business-setting.dto';
import { UpdateBusinessSettingDto } from './dto/update-business-setting.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { BusinessSetting } from './entities/business-setting.entity';
import { Repository } from 'typeorm';

@Injectable()
export class BusinessSettingService {
  constructor(
    @InjectRepository(BusinessSetting)
    private readonly settingRepo: Repository<BusinessSetting>,
  ) {}
  create(createBusinessSettingDto: CreateBusinessSettingDto) {
    return 'This action adds a new businessSetting';
  }

  async findAll() {
    return await this.settingRepo.find({});
  }

  async findOne(name: string) {
    return await this.settingRepo.findOne({
      where: { name },
    });
  }

  async update(
    name: string,
    updateBusinessSettingDto: UpdateBusinessSettingDto,
  ): Promise<BusinessSetting> {
    if (name === 'autoAssignDefault') {
      name = 'auto_assign_default_branch';
    } else if (name === 'requireBranchSelection') {
      name = 'required_branch_for_user';
    } else if (name === 'showBranchInUserList') {
      name = 'show_branch_in_user_list';
    }
    const setting: BusinessSetting | null = await this.settingRepo.findOne({
      where: { name },
    });

    if (!setting) {
      return await this.settingRepo.save({
        name,
        value: updateBusinessSettingDto.value,
      });
    } else {
      setting.value = updateBusinessSettingDto.value;
      return await this.settingRepo.save(setting);
    }
  }
  async bulkUpdate(updateData: Record<any, any>) {
    for (const name of Object.keys(updateData)) {
      if (name) {
        await this.update(name, { value: updateData[name] });
      }
    }
    return this.findAll();
  }

  remove(id: number) {
    return `This action removes a #${id} businessSetting`;
  }
}
