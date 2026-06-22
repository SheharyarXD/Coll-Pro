import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { FieldVisitTask } from '../field-visit/entities/field-visit-task.entity';
import { AgentResource } from '../resources/agent.resource';
import { UserService } from '../user/user.service';

@Controller()
export class AgentController {
  constructor(
    private readonly userService: UserService,
    @InjectRepository(FieldVisitTask)
    private readonly taskRepository: Repository<FieldVisitTask>,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async agents(@Query('type') type?: string): Promise<AgentResource[]> {
    // Support filtering: collectors (level 3), field_agents (level 4), or all assignable users
    const users = await this.userService.agents(type);

    // Get active task counts for all agents
    const userIds = users.map((u) => u.id);

    let taskCounts: any[] = [];
    if (userIds.length > 0) {
      taskCounts = await this.taskRepository
        .createQueryBuilder('task')
        .select('task.assignedAgentId', 'agentId')
        .addSelect('COUNT(*)', 'count')
        .where('task.assignedAgentId IN (:...userIds)', { userIds })
        .andWhere('task.status IN (:...statuses)', {
          statuses: ['pending', 'assigned', 'scheduled', 'in_progress'],
        })
        .groupBy('task.assignedAgentId')
        .getRawMany();
    }

    // Map counts to users
    const countMap = new Map(
      taskCounts.map((tc) => [Number(tc.agentId), Number(tc.count)]),
    );
    const usersWithCounts = users.map((user) => ({
      ...user,
      activeTasks: countMap.get(user.id) || 0,
    }));

    return AgentResource.toCollection(usersWithCounts);
  }
}
