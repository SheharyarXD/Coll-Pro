// src/job-sheet/job-sheet.controller.ts
import { Controller, Get, Query, Res ,NotFoundException} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { JobSheetService } from './job-sheet.service';
import { Response } from 'express';

@ApiTags('Job Sheets')
@Controller('job-sheets')
export class JobSheetController {
  constructor(private readonly jobSheetService: JobSheetService) {}

  @Get('html')
  @ApiOperation({ summary: 'Get HTML of a Job Sheet' })
  @ApiQuery({ name: 'caseId', description: 'ID of the case to generate job sheet', required: true })
  @ApiResponse({ status: 200, description: 'HTML string of the job sheet.' })
  @ApiResponse({ status: 404, description: 'Case not found.' })
  async getJobSheetHTML(@Query('caseId') caseId: string, @Res() res: Response) {
    const caseData: any = await this.jobSheetService.findCaseById(caseId);
    if (!caseData) {
      throw new NotFoundException(`Case with ID ${caseId} not found`);
    }

    const html = this.jobSheetService.generateJobSheetHTML(caseData);
     res.setHeader('Content-Type', 'text/html');
    res.send(html);
    // return { html };
  }
}
