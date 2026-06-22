import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { BranchService } from './branch.service';
import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';
import { BusinessSettingService } from '../business-setting/business-setting.service';

@Controller()
export class BranchController {
  constructor(
    private readonly branchService: BranchService,
    private readonly settingService: BusinessSettingService,
  ) {}

  @Post()
  async create(@Body() createBranchDto: CreateBranchDto) {
    const setting = await this.settingService.findOne(
      'auto_assign_default_branch',
    );
    if (setting && setting.value === '1') {
      await this.branchService.updateByCondition(
        {
          isDefault: 1,
        },
        { isDefault: false },
      );
      createBranchDto.isDefault = true;
    }
    return await this.branchService.create(createBranchDto);
  }

  @Get()
  findAll() {
    return this.branchService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.branchService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateBranchDto: UpdateBranchDto) {
    return this.branchService.update(+id, updateBranchDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.branchService.remove(+id);
  }
}
