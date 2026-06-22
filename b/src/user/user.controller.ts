import {
    BadRequestException,
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    Query,
    UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CallRecord } from '../call-record/entities/call-record.entity';
import { FieldVisitTask } from '../field-visit/entities/field-visit-task.entity';
import { UserResource } from '../resources/user.resource';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateFieldAgentApprovalDto } from './dto/update-field-agent-approval.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserService } from './user.service';

@Controller()
export class UserController {
  constructor(
    private readonly userService: UserService,
    @InjectRepository(FieldVisitTask)
    private readonly taskRepository: Repository<FieldVisitTask>,
    @InjectRepository(CallRecord)
    private readonly callRecordRepository: Repository<CallRecord>,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() createUserDto: CreateUserDto) {
    const user = await this.userService.create({
      ...createUserDto,
    });
    return UserResource.toResponse(user);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll() {
    const users = await this.userService.findAll({}, [
      'role',
      'clients',
      'branch',
      'manager',
      'subordinates',
      'notes',
    ]);

    // Calculate active tasks for each user
    const userIds = users.map(u => u.id);
    
    let taskCounts: any[] = [];
    if (userIds.length > 0) {
      taskCounts = await this.taskRepository
        .createQueryBuilder('task')
        .select('task.assignedAgentId', 'agentId')
        .addSelect('COUNT(*)', 'count')
        .where('task.assignedAgentId IN (:...userIds)', { userIds })
        .andWhere('task.status IN (:...statuses)', { 
          statuses: ['pending', 'assigned', 'scheduled', 'in_progress'] 
        })
        .groupBy('task.assignedAgentId')
        .getRawMany();
    }

    // Calculate call statistics for each user
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    let callStats: any[] = [];
    if (userIds.length > 0) {
      // Get call statistics grouped by agent
      callStats = await this.callRecordRepository
        .createQueryBuilder('call')
        .select('call.agent_id', 'agentId')
        .addSelect('COUNT(*)', 'totalCalls')
        .addSelect(
          `SUM(CASE WHEN call.start_time >= :today THEN 1 ELSE 0 END)`,
          'callsToday',
        )
        .addSelect(
          `SUM(CASE WHEN call.start_time >= :weekAgo THEN 1 ELSE 0 END)`,
          'callsThisWeek',
        )
        .addSelect(
          `SUM(CASE WHEN call.disposition IN ('answered', 'promise_to_pay', 'payment_arranged') THEN 1 ELSE 0 END)`,
          'successfulCalls',
        )
        .addSelect('AVG(call.duration)', 'avgDuration')
        .where('call.agent_id IN (:...userIds)', { userIds })
        .groupBy('call.agent_id')
        .setParameters({ today, weekAgo })
        .getRawMany();
    }

    // Map counts to users
    const taskCountMap = new Map(taskCounts.map(tc => [Number(tc.agentId), Number(tc.count)]));
    const callStatsMap = new Map(
      callStats.map(cs => [
        Number(cs.agentId),
        {
          totalCalls: Number(cs.totalCalls) || 0,
          callsToday: Number(cs.callsToday) || 0,
          callsThisWeek: Number(cs.callsThisWeek) || 0,
          successfulCalls: Number(cs.successfulCalls) || 0,
          avgDuration: Number(cs.avgDuration) || 0,
        },
      ]),
    );

    const usersWithCounts = users.map(user => {
      const stats = callStatsMap.get(user.id) || {
        totalCalls: 0,
        callsToday: 0,
        callsThisWeek: 0,
        successfulCalls: 0,
        avgDuration: 0,
      };
      const successRate =
        stats.totalCalls > 0
          ? Math.round((stats.successfulCalls / stats.totalCalls) * 100)
          : 0;

      return {
        ...user,
        activeTasks: taskCountMap.get(user.id) || 0,
        callsToday: stats.callsToday,
        callsThisWeek: stats.callsThisWeek,
        callsMade: stats.totalCalls,
        callSuccessRate: successRate,
        avgCallDuration: Math.round(stats.avgDuration / 60), // Convert seconds to minutes
      };
    }) as any;

    return UserResource.toCollection(usersWithCounts);
  }

  @Get('field-agents')
  async listFieldAgents(@Query('approved') approved?: string, @Query('status') status?: string) {
    const filter: { approved?: boolean; status?: string } = {};

    if (typeof approved !== 'undefined') {
      if (approved === 'true' || approved === 'false') {
        filter.approved = approved === 'true';
      } else {
        throw new BadRequestException('approved query value must be true or false');
      }
    }

    if (status) {
      filter.status = status;
    }

    const users = await this.userService.findFieldAgents(filter);
    return UserResource.toCollection(users);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const user = await this.userService.findOne(+id);
    if (!user) {
      throw new Error('User not found');
    }
    return UserResource.toResponse(user);
  }

  @Patch('field-agents/:id/approval')
  @UseGuards(JwtAuthGuard)
  async updateFieldAgentApproval(
    @Param('id') id: string,
    @Body() approvalDto: UpdateFieldAgentApprovalDto,
  ) {
    const updatedUser = await this.userService.updateFieldAgentApproval(
      +id,
      approvalDto.approved,
    );
    return UserResource.toResponse(updatedUser);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    const user = await this.userService.update(+id, updateUserDto);
    return UserResource.toResponse(user);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string) {
    return this.userService.remove(+id);
  }
}
