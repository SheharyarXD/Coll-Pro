import { DeepPartial } from 'typeorm';
import { User } from '../user/entities/user.entity';

interface Agent {
  id: number;
  name: string;
  username: string;
  email: string;
  ext: string;
  status: string;
  liveStatus: string;
  role: {
    id: number;
    name: string;
    level: number;
  };
  callsHandled: number;
  totalTalkTime: number;
  lastActivity: Date;
  activeTasks?: number; // Number of active field visit tasks
}
export class AgentResource {
  static toResponse(agent: DeepPartial<User>, activeTasks = 0): Agent {
    return <Agent>{
      id: agent.id,
      name: agent.name,
      username: agent.username,
      email: agent.username, // User entity doesn't have email field, use username
      status: agent.status,
      liveStatus: agent.liveStatus,
      ext: agent.ext,
      role: agent.role ? {
        id: agent.role.id,
        name: agent.role.name,
        level: agent.role.level,
      } : null,
      callsHandled: 0, // Not available in User entity
      totalTalkTime: 0, // Not available in User entity
      lastActivity: agent.updatedAt || new Date(),
      activeTasks,
    };
  }
  static toCollection(agents: Array<DeepPartial<User> & { activeTasks?: number }>): Agent[] {
    return agents.map((agent) => this.toResponse(agent, agent.activeTasks));
  }
}
