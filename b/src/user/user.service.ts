import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { FindOptionsWhere, In, Repository } from 'typeorm';
import { Branch } from '../branch/entities/branch.entity';
import { Client } from '../client/entities/client.entity';
import { Role } from '../role/entities/role.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
    @InjectRepository(Branch)
    private readonly branchRepo: Repository<Branch>,
    @InjectRepository(Client)
    private readonly clientRepo: Repository<Client>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const {
      roleId,
      branchId,
      client,
      managerIds,
      subordinateIds,
      ...userData
    } = createUserDto;

    // Step 1: Fetch role
    const role = await this.roleRepo.findOneBy({ id: roleId });
    if (!role) throw new Error('Role not found');
    let clients: Client[] = [];

    if (client) {
      clients = await this.clientRepo.findBy({ name: In(client) });
    }
    const isFieldAgent = role.slug === 'field-agent' || role.level === 4;
    // Step 2: Fetch branch (if any)
    const branch = branchId
      ? await this.branchRepo.findOneBy({ id: Number(branchId) })
      : null;

    // Step 3: Fetch manager (assumes only one manager allowed)
    const manager =
      managerIds?.length && managerIds[0]
        ? await this.userRepo.findOneBy({ id: managerIds[0] })
        : null;

    // Step 4: Fetch subordinates (if any)
    const subordinates = subordinateIds?.length
      ? await this.userRepo.findBy({ id: In(subordinateIds) })
      : [];

    // Step 5: Create user entity
    const newUser = this.userRepo.create({
      ...userData,
      role,
      clients,
      ...(branch && { branch }),
      ...(manager && { manager }),
      approved: !isFieldAgent,
    });

    // Step 6: Save the user (hashing will happen via @BeforeInsert)
    const savedUser = await this.userRepo.save(newUser);

    // Step 7: Update subordinates to set this new user as their manager
    if (subordinates.length) {
      for (const subordinate of subordinates) {
        subordinate.manager = savedUser;
        await this.userRepo.save(subordinate);
      }
    }

    return savedUser;
  }

  findAll(
    where?: FindOptionsWhere<User> | FindOptionsWhere<User>[],
    relations: string[] = [],
  ) {
    return this.userRepo.find({
      where: where || {},
      relations: relations,
    });
  }

  findOne(id: number) {
    return this.userRepo.findOne({ where: { id }, relations: ['role'] });
  }
  async findOneByWhere(
    where: FindOptionsWhere<User>,
    relations: string[] = [],
  ) {
    return await this.userRepo.findOne({ where: where, relations: relations });
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new Error('User not found');
    const { password, roleId, ...rest } = updateUserDto as any;

    // Handle role change if roleId provided
    let newRole: Role | null = null;
    if (typeof roleId !== 'undefined' && roleId !== null) {
      newRole = await this.roleRepo.findOneBy({ id: Number(roleId) });
      if (!newRole) throw new Error('Role not found');
    }

    let updatedUser: User;
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      updatedUser = this.userRepo.merge(user, {
        ...rest,
        ...(newRole ? { role: newRole } : {}),
        password: hashedPassword,
      });
    } else {
      updatedUser = this.userRepo.merge(user, {
        ...rest,
        ...(newRole ? { role: newRole } : {}),
      });
    }

    const saved = await this.userRepo.save(updatedUser);

    return saved;
  }

  remove(id: number) {
    return this.userRepo.delete(id);
  }

  async agents(type?: string): Promise<User[]> {
    // Support filtering by type:
    // - 'collectors' => level 3
    // - 'field_agents' => level 4
    // - 'supervisors' => level 2
    // - 'team_leaders' => level 2
    // - no type => all assignable users (levels 2, 3, 4)

    let levels: number[] = [2, 3, 4]; // Default: all assignable roles

    if (type) {
      const typeMap: Record<string, number[]> = {
        collectors: [3],
        field_agents: [4],
        supervisors: [2],
        team_leaders: [2],
        managers: [2],
      };
      levels = typeMap[type.toLowerCase()] || levels;
    }

    return await this.userRepo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .where('user.status = :status', { status: 'active' })
      .andWhere('role.level IN (:...levels)', { levels })
      .orderBy('user.name', 'ASC')
      .getMany();
  }
  async updateStatus(userId: number, status: string) {
    return await this.userRepo.update(userId, { liveStatus: status });
  }
  async count(where?: FindOptionsWhere<User>) {
    return await this.userRepo.count({
      where: where ?? {},
    });
  }

  async agentsCount(): Promise<number> {
    return await this.userRepo
      .createQueryBuilder('user')
      .leftJoin('user.role', 'role')
      .where('role.level = :level and user.status = :status', {
        level: 3,
        status: 'active',
      })
      .getCount();
  }

  private isFieldAgentRole(role?: Role | null): boolean {
    if (!role) return false;
    return role.slug === 'field-agent' || role.level === 4;
  }

  async findFieldAgents(filter?: { approved?: boolean; status?: string }) {
    const query = this.userRepo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .where('role.level = :level', { level: 4 });

    if (filter?.approved !== undefined) {
      query.andWhere('user.approved = :approved', {
        approved: filter.approved,
      });
    }

    if (filter?.status) {
      query.andWhere('user.status = :status', { status: filter.status });
    }

    return await query.orderBy('user.created_at', 'DESC').getMany();
  }

  async updateFieldAgentApproval(userId: number, approved: boolean) {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: ['role'],
    });
    if (!user) throw new Error('User not found');
    if (!this.isFieldAgentRole(user.role))
      throw new Error('User is not a field agent');

    user.approved = approved;
    user.status = approved ? 'active' : 'rejected';
    user.liveStatus = approved ? user.liveStatus : 'Offline';

    return await this.userRepo.save(user);
  }
}
