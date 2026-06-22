import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UnauthorizedException,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  ValidationPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request as ExpressRequest, Response } from 'express';
import { diskStorage } from 'multer';
import * as path from 'path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../auth/permissions.guard';
import { Permissions } from '../common/decorators/permissions.decorator';
import { StatusService } from '../status/status.service';
import { CaseCommunicationsService } from './case-communications.service';
import { CaseShareService } from './case-share.service';
import { CaseService } from './case.service';
import { BulkCaseFilterDto } from './dto/bulk-case-filter.dto';
import { CaseCommunicationsQueryDto } from './dto/case-communications-query.dto';
import { CaseQueryDto } from './dto/case-query.dto';
import { CreateCaseDto } from './dto/create-case.dto';
import {
  CreatePrivateShareDto,
  CreatePublicShareDto,
} from './dto/create-share.dto';
import { UpdateCaseDto } from './dto/update-case.dto';
import { EscalatePromiseData } from './interfaces/escalate-promise.interface';

@Controller()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Permissions('view_hard_collection')
@ApiBearerAuth('bearerAuth')
@ApiTags('Cases')
export class CaseController {
  constructor(
    private readonly caseService: CaseService,
    private readonly statusService: StatusService,
    private readonly caseShareService: CaseShareService,
    private readonly caseCommunicationsService: CaseCommunicationsService,
  ) {}

  // Strongly-typed request shape injected by JwtAuthGuard
  private getUserId(req: AuthenticatedRequest): number {
    const id = req.user?.userId ?? req.user?.id;
    if (id === undefined || id === null) {
      throw new UnauthorizedException('Authenticated user not found');
    }
    return Number(id);
  }

  @Post()
  @Permissions('edit_hard_collection', 'manage_hard_collection')
  create(@Body() createCaseDto: CreateCaseDto) {
    return this.caseService.create(createCaseDto);
  }

  @Get()
  findAll(@Query(ValidationPipe) query: CaseQueryDto) {
    return this.caseService.findAll(query);
  }

  @Get('statuses')
  async getCaseStatuses() {
    // Filter statuses that are assigned to the hard collection module (id = 2)
    return this.statusService.findByModuleId(2);
  }

  @Get(':id/communications')
  getCommunications(
    @Param('id') id: string,
    @Query(ValidationPipe) query: CaseCommunicationsQueryDto,
  ) {
    return this.caseCommunicationsService.listCommunications(+id, {
      limit: query.limit,
      sort: query.sort,
    });
  }

  @Get(':id/documents')
  getDocuments(@Param('id') id: string) {
    return this.caseCommunicationsService.listDocuments(+id);
  }

  @Get(':id/documents/:documentId/download')
  async downloadDocument(
    @Param('id') id: string,
    @Param('documentId') documentId: string,
    @Res() res: Response,
  ) {
    const attachment = await this.caseCommunicationsService.getDocumentAttachment(
      +id,
      +documentId,
    );
    return res.sendFile(attachment.filePath);
  }

  @Post(':id/documents')
  @Permissions('edit_hard_collection', 'manage_hard_collection')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/case-documents',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = path.extname(file.originalname);
          cb(null, `case-doc-${uniqueSuffix}${ext}`);
        },
      }),
      limits: {
        fileSize: 20 * 1024 * 1024, // 20MB limit
      },
      fileFilter: (req, file, cb) => {
        // Allow common document types
        const allowedMimes = [
          'image/jpeg',
          'image/png',
          'image/jpg',
          'image/webp',
          'image/gif',
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'application/vnd.ms-excel',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ];
        if (allowedMimes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new Error('Invalid file type. Only images, PDFs, Word, and Excel files are allowed'), false);
        }
      },
    }),
  )
  async uploadDocument(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: AuthenticatedRequest,
  ) {
    const userId = this.getUserId(req);
    return this.caseCommunicationsService.createDocument(+id, file, userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.caseService.findOne(+id);
  }

  @Patch(':id')
  @Permissions('edit_hard_collection', 'manage_hard_collection')
  update(@Param('id') id: string, @Body() updateCaseDto: UpdateCaseDto) {
    return this.caseService.update(+id, updateCaseDto);
  }

  @Delete(':id')
  @Permissions('manage_hard_collection')
  remove(@Param('id') id: string) {
    return this.caseService.remove(+id);
  }

  @Post('escalate-promise')
  escalateFromPromise(@Body() promiseData: EscalatePromiseData) {
    return this.caseService.escalateFromPromise(promiseData);
  }

  // Bulk operations support: return lightweight case data by filter
  @Post('bulk/list')
  @Permissions('view_hard_collection')
  listLightByFilter(@Body(ValidationPipe) dto: BulkCaseFilterDto) {
    return this.caseService.listLightByFilter(dto);
  }

  // Share link endpoints
  @Post(':id/share/public')
  @Permissions('view_hard_collection')
  createPublicShare(
    @Param('id') id: string,
    @Body() dto: CreatePublicShareDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const userId = this.getUserId(req);
    return this.caseShareService.generatePublicLink(+id, userId, dto);
  }

  @Post(':id/share/private')
  @Permissions('view_hard_collection')
  createPrivateShare(
    @Param('id') id: string,
    @Body() dto: CreatePrivateShareDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const userId = this.getUserId(req);
    return this.caseShareService.generatePrivateLink(+id, userId, dto);
  }

  @Get(':id/shares')
  @Permissions('view_hard_collection')
  getCaseShares(@Param('id') id: string) {
    return this.caseShareService.getCaseShares(+id);
  }

  @Delete('shares/:shareId')
  @Permissions('view_hard_collection')
  revokeShare(@Param('shareId') shareId: string, @Req() req: any) {
    const userId = this.getUserId(req as AuthenticatedRequest);
    return this.caseShareService.revokeShare(+shareId, userId);
  }

  // Fallback: revoke by token to avoid ID mismatches across environments
  @Delete('shares/token/:token')
  @Permissions('view_hard_collection')
  async revokeShareByToken(@Param('token') token: string, @Req() req: any) {
    const userId = this.getUserId(req as AuthenticatedRequest);
    await this.caseShareService.revokeShareByToken(token, userId);
    return { success: true };
  }
}

// Local type to avoid any in request handlers
type AuthenticatedRequest = ExpressRequest & {
  user?: {
    userId?: number | string;
    id?: number | string;
  };
};
