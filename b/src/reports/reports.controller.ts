import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('overview')
  async getOverview(@Query('clientIds') clientIds?: string) {
    const clientIdArray = clientIds
      ? clientIds
          .split(',')
          .map((id) => parseInt(id.trim()))
          .filter((id) => !isNaN(id))
      : undefined;

    const overview = await this.reportsService.getOverview(clientIdArray);
    const kpiData = await this.reportsService.getKPIData(clientIdArray);

    return {
      success: true,
      data: {
        ...overview,
        kpiData,
      },
    };
  }

  @Get('financial-summary')
  async getFinancialSummary(
    @Query('period') period?: string,
    @Query('clientIds') clientIds?: string,
  ) {
    const clientIdArray = clientIds
      ? clientIds
          .split(',')
          .map((id) => parseInt(id.trim()))
          .filter((id) => !isNaN(id))
      : undefined;

    const data = await this.reportsService.getFinancialSummary(
      period || 'current',
      clientIdArray,
    );

    return {
      success: true,
      data,
    };
  }

  @Get('kpi')
  async getKPI(@Query('clientIds') clientIds?: string) {
    const clientIdArray = clientIds
      ? clientIds
          .split(',')
          .map((id) => parseInt(id.trim()))
          .filter((id) => !isNaN(id))
      : undefined;

    const kpiData = await this.reportsService.getKPIData(clientIdArray);

    return {
      success: true,
      data: kpiData,
    };
  }

  @Get('collector-performance')
  async collectorPerformance(
    @Query()
    query: {
      dateFrom?: string;
      dateTo?: string;
      collectorId?: string;
      teamId?: string;
      status?: string;
      limit?: number;
      offset?: number;
    },
  ) {
    return await this.reportsService.collectorPerformance(query);
  }
  @Get('daily-activity')
  async dailyActivity(@Query() query: { date?: string; collectorId?: string }) {
    return await this.reportsService.dailyActivity(query);
  }

  @Get('recovery-summary')
  async getRecoverySummary(
    @Query('period') period?: string,
    @Query('clientIds') clientIds?: string,
  ) {
    const clientIdArray = clientIds
      ? clientIds
          .split(',')
          .map((id) => parseInt(id.trim()))
          .filter((id) => !isNaN(id))
      : undefined;

    const data = await this.reportsService.getRecoverySummary(
      period || 'last30days',
      clientIdArray,
    );
    return {
      success: true,
      data,
    };
  }

  @Get('credit-analytics')
  async getCreditAnalytics(@Query('clientIds') clientIds?: string) {
    const clientIdArray = clientIds
      ? clientIds
          .split(',')
          .map((id) => parseInt(id.trim()))
          .filter((id) => !isNaN(id))
      : undefined;

    const data = await this.reportsService.getCreditAnalytics(clientIdArray);
    return {
      success: true,
      data,
    };
  }

  @Get('attendance')
  async getAttendance(
    @Query() query: { startDate?: string; endDate?: string; userId?: string },
  ) {
    return await this.reportsService.getAttendance(query);
  }
  @Get('customer-records')
  async getCustomerRecords(@Query() query: Record<string, unknown>) {
    return await this.reportsService.getCustomerRecords(query);
  }
}
