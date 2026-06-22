import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as fs from 'fs';
import { Between, Like, Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';
import {
    CreateFieldVisitReportDto,
    CreateFieldVisitTaskDto,
    UpdateFieldVisitTaskDto,
} from './dto/field-visit.dto';
import { FieldVisitAttachment } from './entities/field-visit-attachment.entity';
import { FieldVisitReport } from './entities/field-visit-report.entity';
import { FieldVisitTask } from './entities/field-visit-task.entity';

@Injectable()
export class FieldVisitService {
  constructor(
    @InjectRepository(FieldVisitTask)
    private taskRepository: Repository<FieldVisitTask>,
    @InjectRepository(FieldVisitReport)
    private reportRepository: Repository<FieldVisitReport>,
    @InjectRepository(FieldVisitAttachment)
    private attachmentRepository: Repository<FieldVisitAttachment>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  // Task Operations
  async createTask(createDto: CreateFieldVisitTaskDto, createdBy: string): Promise<FieldVisitTask> {
    const task = this.taskRepository.create({
      ...createDto,
      createdBy,
    });

    const savedTask = await this.taskRepository.save(task);

    return this.getTaskById(savedTask.id);
  }

  async getTasks(filters?: any): Promise<FieldVisitTask[]> {
    const where: any = {};

    if (filters?.status && filters.status !== 'all') {
      where.status = filters.status;
    }

    if (filters?.priority && filters.priority !== 'all') {
      where.priority = filters.priority;
    }

    if (filters?.assignedAgentId && filters.assignedAgentId !== 'all') {
      where.assignedAgentId = filters.assignedAgentId;
    }

    if (filters?.searchTerm) {
      where.debtorName = Like(`%${filters.searchTerm}%`);
    }

    if (filters?.dateFrom && filters?.dateTo) {
      where.scheduledDate = Between(filters.dateFrom, filters.dateTo);
    } else if (filters?.dateFilter) {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      switch (filters.dateFilter) {
        case 'today':
          where.scheduledDate = today.toISOString().split('T')[0];
          break;
        case 'tomorrow':
          where.scheduledDate = tomorrow.toISOString().split('T')[0];
          break;
        case 'this_week':
          const weekEnd = new Date(today);
          weekEnd.setDate(today.getDate() + 7);
          where.scheduledDate = Between(
            today.toISOString().split('T')[0],
            weekEnd.toISOString().split('T')[0],
          );
          break;
      }
    }

    const tasks = await this.taskRepository.find({
      where,
      relations: ['agent'],
      order: { scheduledDate: 'ASC', scheduledTime: 'ASC' },
    });

    return tasks.map(this.mapTaskToResponse);
  }

  async getTaskById(id: number): Promise<FieldVisitTask> {
    const task = await this.taskRepository.findOne({
      where: { id },
      relations: ['agent'],
    });

    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    return this.mapTaskToResponse(task);
  }

  async updateTask(id: number, updateDto: UpdateFieldVisitTaskDto): Promise<FieldVisitTask> {
    const task = await this.taskRepository.findOne({ where: { id } });

    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    // Update task
    await this.taskRepository.update(id, updateDto);

    return this.getTaskById(id);
  }

  async deleteTask(id: number): Promise<void> {
    const task = await this.taskRepository.findOne({ where: { id } });

    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    await this.taskRepository.delete(id);
  }

  // Report Operations
  async createReport(createDto: CreateFieldVisitReportDto): Promise<FieldVisitReport> {
    const report = this.reportRepository.create({
      ...createDto,
      visitDate: new Date(),
    });

    const savedReport = await this.reportRepository.save(report);

    // Update task with report data
    const task = await this.taskRepository.findOne({
      where: { id: createDto.taskId },
    });

    if (task) {
      await this.taskRepository.update(createDto.taskId, {
        status: 'completed',
        actualAmountCollected: createDto.paymentCollected || 0,
        outcome: createDto.outcome,
        actualEndTime: new Date(),
      });
    }

    return this.getReportById(savedReport.id);
  }

  async getReports(taskId?: number, agentId?: number): Promise<FieldVisitReport[]> {
    const where: any = {};

    if (taskId) {
      where.taskId = taskId;
    }

    if (agentId) {
      where.agentId = agentId;
    }

    const reports = await this.reportRepository.find({
      where,
      relations: ['task', 'agent'],
      order: { visitDate: 'DESC' },
    });

    return reports.map(this.mapReportToResponse);
  }

  async getReportById(id: number): Promise<FieldVisitReport> {
    const report = await this.reportRepository.findOne({
      where: { id },
      relations: ['task', 'agent'],
    });

    if (!report) {
      throw new NotFoundException(`Report with ID ${id} not found`);
    }

    return this.mapReportToResponse(report);
  }

  // Agent Operations - Now uses User entity with role level = 4
  async getAgents(): Promise<User[]> {
    // Fetch users with role level 4 (field agents)
    const agents = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .where('role.level = :level', { level: 4 })
      .andWhere('user.status = :status', { status: 'active' })
      .orderBy('user.name', 'ASC')
      .getMany();

    return agents;
  }

  async getAgentById(id: number): Promise<User> {
    const agent = await this.userRepository.findOne({
      where: { id },
      relations: ['role'],
    });

    if (!agent) {
      throw new NotFoundException(`Agent with ID ${id} not found`);
    }

    // Verify it's a field agent (level 4)
    if (agent.role?.level !== 4) {
      throw new NotFoundException(`User with ID ${id} is not a field agent`);
    }

    return agent;
  }

  // Metrics
  async getMetrics(): Promise<any> {
    const tasks = await this.taskRepository.find();
    
    // Count active field agents (users with role level 4)
    const activeAgentsCount = await this.userRepository
      .createQueryBuilder('user')
      .leftJoin('user.role', 'role')
      .where('role.level = :level', { level: 4 })
      .andWhere('user.status = :status', { status: 'active' })
      .getCount();

    const today = new Date().toISOString().split('T')[0];
    const todayTasks = tasks.filter((t) => t.scheduledDate === today);

    const completedTasks = tasks.filter((t) => t.status === 'completed');
    const pendingTasks = tasks.filter((t) => t.status === 'pending');
    const inProgressTasks = tasks.filter((t) => t.status === 'in_progress');

    const totalPaymentsCollected = completedTasks.reduce(
      (sum, task) => sum + Number(task.actualAmountCollected || 0),
      0,
    );

    const activeAgents = activeAgentsCount;

    return {
      totalTasks: tasks.length,
      completedTasks: completedTasks.length,
      pendingTasks: pendingTasks.length,
      inProgressTasks: inProgressTasks.length,
      successRate:
        completedTasks.length > 0
          ? (completedTasks.filter((t) => t.outcome === 'payment_collected').length /
              completedTasks.length) *
            100
          : 0,
      averageVisitTime:
        completedTasks.length > 0
          ? completedTasks.reduce((sum, t) => sum + (t.actualDuration || 0), 0) /
            completedTasks.length
          : 0,
      totalPaymentsCollected,
      totalAmountCollected: totalPaymentsCollected,
      activeAgents,
      todayVisits: todayTasks.length,
      averageResponseTime: 0,
    };
  }

  // Attachment Operations
  async addAttachment(
    taskId: number,
    file: Express.Multer.File,
    userId: number,
    description?: string,
    attachmentType?: string,
    gpsLatitude?: number,
    gpsLongitude?: number,
  ): Promise<FieldVisitAttachment> {
    // Verify task exists
    const task = await this.taskRepository.findOne({ where: { id: taskId } });
    if (!task) {
      throw new NotFoundException(`Task with ID ${taskId} not found`);
    }

    // Determine file type from mime type
    const fileType = file.mimetype.startsWith('image/')
      ? 'image'
      : file.mimetype.includes('pdf')
        ? 'document'
        : 'other';

    const attachment = this.attachmentRepository.create({
      taskId,
      fileName: file.filename,
      originalName: file.originalname,
      filePath: file.path,
      fileType,
      mimeType: file.mimetype,
      fileSize: file.size,
      attachmentType: (attachmentType as any) || 'photo',
      description,
      gpsLatitude,
      gpsLongitude,
      uploadedBy: userId,
    });

    return this.attachmentRepository.save(attachment);
  }

  async getAttachments(taskId: number): Promise<FieldVisitAttachment[]> {
    return this.attachmentRepository.find({
      where: { taskId },
      relations: ['uploader'],
      order: { createdAt: 'DESC' },
    });
  }

  async getAttachment(id: number): Promise<FieldVisitAttachment> {
    const attachment = await this.attachmentRepository.findOne({
      where: { id },
      relations: ['uploader', 'task'],
    });
    if (!attachment) {
      throw new NotFoundException(`Attachment with ID ${id} not found`);
    }
    return attachment;
  }

  async deleteAttachment(id: number, userId: number): Promise<void> {
    const attachment = await this.getAttachment(id);

    // Optional: Check if user owns the attachment or has permission
    // if (attachment.uploadedBy !== userId) {
    //   throw new ForbiddenException('You can only delete your own attachments');
    // }

    // Delete physical file
    try {
      if (fs.existsSync(attachment.filePath)) {
        fs.unlinkSync(attachment.filePath);
      }
    } catch (error) {
      console.error('Failed to delete file:', error);
      // Continue with database deletion even if file delete fails
    }

    await this.attachmentRepository.remove(attachment);
  }

  // Helper methods
  private mapTaskToResponse(task: FieldVisitTask): FieldVisitTask {
    if (task.coordinatesLat && task.coordinatesLng) {
      task.coordinates = {
        latitude: Number(task.coordinatesLat),
        longitude: Number(task.coordinatesLng),
      };
    }
    return task;
  }

  private mapReportToResponse(report: FieldVisitReport): FieldVisitReport {
    if (report.locationLat && report.locationLng) {
      report.location = {
        latitude: Number(report.locationLat),
        longitude: Number(report.locationLng),
        accuracy: report.locationAccuracy,
      };
    }
    return report;
  }
}
