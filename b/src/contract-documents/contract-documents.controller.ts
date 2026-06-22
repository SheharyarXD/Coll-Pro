import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ContractDocumentsService } from './contract-documents.service';
import { CreateContractDocumentVersionDto } from './dto/create-contract-document-version.dto';
import { CreateContractDocumentDto } from './dto/create-contract-document.dto';
import { UpdateContractDocumentFieldAgentsDto } from './dto/update-contract-document-field-agents.dto';

@Controller()
@UseGuards(JwtAuthGuard)
export class ContractDocumentsController {
  constructor(private readonly service: ContractDocumentsService) {}

  @Get()
  async list(@Query('userId') userId?: string) {
    if (userId) {
      return await this.service.listByFieldAgent(Number(userId));
    }

    return await this.service.list();
  }

  @Get('by-user/:userId')
  async listByUser(@Param('userId') userId: string) {
    return await this.service.listByFieldAgent(Number(userId));
  }

  @Get(':id/download')
  async downloadPdf(@Param('id') id: string, @Res() res: Response, @Req() req: any) {
    const userId = req.user?.userId ?? req.user?.id;
    const { buffer, fileName } = await this.service.generatePdf(
      Number(id),
      userId ? Number(userId) : undefined,
    );

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.send(buffer);
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    return await this.service.getById(Number(id));
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return await this.service.delete(Number(id));
  }

  @Post()
  async create(@Body() body: CreateContractDocumentDto, @Req() req: any) {
    const userId = req.user?.userId ?? req.user?.id;
    return await this.service.create(body, userId ? Number(userId) : undefined);
  }

  @Post(':id/versions')
  async addVersion(
    @Param('id') id: string,
    @Body() body: CreateContractDocumentVersionDto,
    @Req() req: any,
  ) {
    const userId = req.user?.userId ?? req.user?.id;
    return await this.service.addVersion(
      Number(id),
      body.contentHtml,
      userId ? Number(userId) : undefined,
    );
  }

  @Put(':id/field-agents')
  async setFieldAgents(
    @Param('id') id: string,
    @Body() body: UpdateContractDocumentFieldAgentsDto,
  ) {
    return await this.service.setFieldAgents(Number(id), body.userIds);
  }

  @Post(':id/decision')
  async setMyDecision(
    @Param('id') id: string,
    @Body() body: { decision: 'accept' | 'reject' },
    @Req() req: any,
  ) {
    const userId = req.user?.userId ?? req.user?.id;
    return await this.service.setMyDecision(Number(id), Number(userId), body?.decision);
  }

  @Post('validate')
  async validate(@Body() body: { contentHtml: string }) {
    return await this.service.validateContent(body.contentHtml);
  }
}
