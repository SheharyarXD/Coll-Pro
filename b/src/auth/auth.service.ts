import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Request } from 'express';
import { Role } from 'src/role/entities/role.entity';
import { User } from 'src/user/entities/user.entity';
import { LessThanOrEqual, Repository } from 'typeorm';
import { Schedule } from '../schedule/schedule.entity';
import { RegisterFieldAgentDto } from './dto/register-field-agent.dto';
import { UserLog } from './entities/user-log.entity';
@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private usersRepo: Repository<User>,
    @InjectRepository(Role) private rolesRepo: Repository<Role>,
    @InjectRepository(UserLog)
    private userLogRepo: Repository<UserLog>,
    @InjectRepository(Schedule)
    private shiftRepo: Repository<Schedule>,
    private jwtService: JwtService,
  ) {}

  async validateUser(username: string, pass: string) {
    const user = await this.usersRepo.findOne({
      where: { username },
      relations: ['role', 'role.permissions'],
    });
    if (user && (await bcrypt.compare(pass, user.password))) {
      const isFieldAgent =
        user.role &&
        (user.role.slug === 'field-agent' || user.role.level === 4);
      if (isFieldAgent && !user.approved) {
        throw new Error(
          'Your account is not approved yet. Please contact Administration!',
        );
      }
      // const { password, ...rest } = user;
      // return rest;
      return await this.usersRepo.save(user);
    }
    return null;
  }

  async login(user: User, req: Request) {
    const logoutLog = this.userLogRepo.create({
      userId: user.id,
      type: 'login',
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent'],
    });
    await this.userLogRepo.save(logoutLog);
    const payload = {
      username: user.username,
      sub: user.id,
      role: user.role.name,
      // permissions: user.role.permissions.map((p) => p.name),
      permissions: user.role.permissions.map((p) => p.slug),
    };
    return this.jwtService.sign(payload);
  }
  async timeCheck(user: User) {
    let liveStatus = 'Available';
    let status = 'active';
    let inTime = true;
    const lastLogin = user.lastLogin
      ? user.lastLogin.toISOString().split('T')[0]
      : user.lastLogin;
    const now = new Date();
    const nowDate = now.toISOString().split('T')[0];
    const shift = await this.shiftRepo.findOne({
      where: {
        userId: user.id,
        date: LessThanOrEqual(nowDate),
      },
    });
    if (
      lastLogin != nowDate &&
      shift &&
      ![1, 2].includes(<number>user.role.level)
    ) {
      const [hours, minutes] = shift.startTime.split(':').map(Number);
      const shiftStart = new Date();
      shiftStart.setHours(hours, minutes, 0, 0);
      const graceEnd = new Date(shiftStart.getTime() + 5 * 60 * 1000);
      if (now > graceEnd) {
        inTime = false;
        liveStatus = 'Offline';
        status = 'block';
      }
    }
    const updatedUser = this.usersRepo.merge(user, {
      status: status,
      lastLogin: now,
      liveStatus: liveStatus,
    });
    await this.usersRepo.save(updatedUser);
    return inTime;
  }

  async logout(
    userId: number,
    logoutReason: string,
    ipAddress?: string,
    userAgent?: string,
  ) {
    // Update user live status to offline
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (user) {
      user.liveStatus = 'Offline';
      await this.usersRepo.save(user);
    }
    const type = 'logout';
    // Create logout log entry
    const logoutLog = this.userLogRepo.create({
      userId,
      type: type,
      logoutReason,
      ipAddress,
      userAgent,
    });

    return await this.userLogRepo.save(logoutLog);
  }

  async registerFieldAgent(dto: RegisterFieldAgentDto): Promise<User> {
    const normalizedPhone = (dto.phoneNumber || '').trim();
    if (!normalizedPhone) {
      throw new Error('Phone number is required');
    }

    const existing = await this.usersRepo.findOne({
      where: { username: normalizedPhone },
    });
    if (existing) {
      throw new Error('A user with this phone number already exists');
    }

    // Enforce Field Agent role (slug: field-agent, level: 4)
    const roleBySlug = await this.rolesRepo.findOne({
      where: { slug: 'field-agent' },
    });
    const roleByLevel = await this.rolesRepo.findOne({
      where: { level: 4 as any },
    });
    const role = roleBySlug || roleByLevel;
    if (!role) throw new Error('Field Agent role not found');

    const user = this.usersRepo.create({
      username: normalizedPhone,
      name: dto.name,
      password: dto.password,
      status: 'pending',
      approved: false,
      role,
      phoneNumber: normalizedPhone,
      pinfl: dto.pinfl,
      passportNumber: dto.passportNumber,
      employeeAddress: dto.employeeAddress,
      passportIssueDate: dto.passportIssueDate
        ? new Date(dto.passportIssueDate)
        : null,
      passportIssuePlace: dto.passportIssuePlace,
    });

    return await this.usersRepo.save(user);
  }
}
