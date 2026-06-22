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
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { diskStorage } from 'multer';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import {
  CreateFieldVisitReportDto,
  CreateFieldVisitTaskDto,
  UpdateFieldVisitTaskDto,
} from './dto/field-visit.dto';
import { FieldVisitService } from './field-visit.service';

@ApiTags('Field Visit')
@ApiBearerAuth('bearerAuth')
@Controller('field-visit')
@UseGuards(JwtAuthGuard)
export class FieldVisitController {
  constructor(private readonly fieldVisitService: FieldVisitService) {}

  // Task Endpoints
  @Post('tasks')
  createTask(@Body() createDto: CreateFieldVisitTaskDto, @Req() req: any) {
    const createdBy = req.user?.username || 'System';
    return this.fieldVisitService.createTask(createDto, createdBy);
  }

  @Get('tasks')
  getTasks(@Query() filters: any) {
    return this.fieldVisitService.getTasks(filters);
  }

  @Get('tasks/:id')
  getTaskById(@Param('id') id: string) {
    return this.fieldVisitService.getTaskById(+id);
  }

  @Patch('tasks/:id')
  updateTask(@Param('id') id: string, @Body() updateDto: UpdateFieldVisitTaskDto) {
    return this.fieldVisitService.updateTask(+id, updateDto);
  }

  @Delete('tasks/:id')
  deleteTask(@Param('id') id: string) {
    return this.fieldVisitService.deleteTask(+id);
  }

  // Report Endpoints
  @Post('reports')
  createReport(@Body() createDto: CreateFieldVisitReportDto) {
    return this.fieldVisitService.createReport(createDto);
  }

  @Get('reports')
  getReports(@Query('taskId') taskId?: string, @Query('agentId') agentId?: string) {
    return this.fieldVisitService.getReports(taskId ? +taskId : undefined, agentId ? +agentId : undefined);
  }

  @Get('reports/:id')
  getReportById(@Param('id') id: string) {
    return this.fieldVisitService.getReportById(+id);
  }

  // Agent Endpoints - Field agents are now users with role level = 4
  // Use /users endpoint to create/update field agents by assigning role with level 4
  @Get('agents')
  getAgents() {
    return this.fieldVisitService.getAgents();
  }

  @Get('agents/:id')
  getAgentById(@Param('id') id: string) {
    return this.fieldVisitService.getAgentById(+id);
  }

  // Metrics Endpoint
  @Get('metrics')
  getMetrics() {
    return this.fieldVisitService.getMetrics();
  }

  // Attachment Endpoints
  @Post('tasks/:id/attachments')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Director', 'Field Agent')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/field-visits',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = file.originalname.split('.').pop();
          cb(null, `${uniqueSuffix}.${ext}`);
        },
      }),
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
      },
      fileFilter: (req, file, cb) => {
        // Allow images and PDFs
        if (file.mimetype.match(/\/(jpg|jpeg|png|gif|pdf)$/)) {
          cb(null, true);
        } else {
          cb(new Error('Only image files (JPG, PNG, GIF) and PDFs are allowed'), false);
        }
      },
    }),
  )
  async uploadAttachment(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('description') description: string,
    @Body('attachmentType') attachmentType: string,
    @Body('gpsLatitude') gpsLatitude: string,
    @Body('gpsLongitude') gpsLongitude: string,
    @Req() req: any,
  ) {
    const userId = req.user?.userId ?? req.user?.id;
    return this.fieldVisitService.addAttachment(
      +id,
      file,
      userId,
      description,
      attachmentType,
      gpsLatitude ? parseFloat(gpsLatitude) : undefined,
      gpsLongitude ? parseFloat(gpsLongitude) : undefined,
    );
  }

  @Get('tasks/:id/attachments')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Director', 'Field Agent')
  getAttachments(@Param('id') id: string) {
    return this.fieldVisitService.getAttachments(+id);
  }

  @Get('attachments/:attachmentId/download')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Director', 'Field Agent')
  async downloadAttachment(
    @Param('attachmentId') attachmentId: string,
    @Res() res: Response,
  ) {
    const attachment = await this.fieldVisitService.getAttachment(+attachmentId);
    return res.sendFile(attachment.filePath, { root: './' });
  }

  @Delete('attachments/:attachmentId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Director', 'Field Agent')
  async deleteAttachment(
    @Param('attachmentId') attachmentId: string,
    @Req() req: any,
  ) {
    const userId = req.user?.userId ?? req.user?.id;
    await this.fieldVisitService.deleteAttachment(+attachmentId, userId);
    return { success: true, message: 'Attachment deleted successfully' };
  }
}
