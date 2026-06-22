// src/job-sheet/job-sheet.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { generateJobSheetHTML } from './job-sheet.template';
import { CaseService } from '../case/case.service';

@Injectable()
export class JobSheetService {
  constructor(private readonly caseService: CaseService) {}

  // Fetch actual case from DB using CaseService
  async findCaseById(id: string): Promise<any> {
    const caseData = await this.caseService.findOne(+id);
    if (!caseData) throw new NotFoundException(`Case ${id} not found`);
    return caseData;
  }

  generateJobSheetHTML(caseData: any): string {
    return generateJobSheetHTML(caseData);
  }

}
