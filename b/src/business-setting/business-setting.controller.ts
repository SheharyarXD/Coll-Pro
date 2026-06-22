import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { BusinessSettingService } from './business-setting.service';
import { CreateBusinessSettingDto } from './dto/create-business-setting.dto';
import { UpdateBusinessSettingDto } from './dto/update-business-setting.dto';
import { BusinessSettingResource } from '../resources/business-setting.resource';
import { BusinessSetting } from './entities/business-setting.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller()
export class BusinessSettingController {
  constructor(
    private readonly businessSettingService: BusinessSettingService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() createBusinessSettingDto: CreateBusinessSettingDto) {
    return this.businessSettingService.create(createBusinessSettingDto);
  }

  @Get()
  async findAll(): Promise<Record<string, any>> {
    const settings: BusinessSetting[] =
      await this.businessSettingService.findAll();
    return BusinessSettingResource.toCollection(settings);
  }

  @Get(':name')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('name') name: string) {
    const setting: BusinessSetting | null =
      await this.businessSettingService.findOne(name);
    if (!setting) {
      throw new Error(`Setting with name ${name} not found`);
    }
    return BusinessSettingResource.toResponse(setting);
  }

  @Patch(':name')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('name') name: string,
    @Body() updateBusinessSettingDto: UpdateBusinessSettingDto,
  ) {
    return await this.businessSettingService.update(
      name,
      updateBusinessSettingDto,
    );
  }
  @Post('bulk-add-update')
  @UseGuards(JwtAuthGuard)
  async bulkUpdate(@Body() updateBusinessSettingDto: Record<any, any>) {
    return await this.businessSettingService.bulkUpdate(
      updateBusinessSettingDto,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string) {
    return this.businessSettingService.remove(+id);
  }
}
