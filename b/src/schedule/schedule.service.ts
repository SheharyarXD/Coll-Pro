import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Schedule } from './schedule.entity';
import { CreateScheduleDto } from './dto/create-schedule.dto';
import { UpdateScheduleDto } from './dto/update-schedule.dto';

@Injectable()
export class ScheduleService {
constructor(
@InjectRepository(Schedule)
private repo: Repository<Schedule>,
) {}

// Fetch all schedules with related user and department
findAll() {
return this.repo.find({ relations: ['user', 'department'] });
}

// Fetch schedules by department
findByDepartment(departmentId: number) {
return this.repo.find({
where: { departmentId },
relations: ['user', 'department'],
});
}

// Fetch schedules by user
findByUser(userId: number) {
return this.repo.find({
where: { userId },
relations: ['user', 'department'],
});
}

// Create new schedule(s) - supports multiple users
async create(dto: CreateScheduleDto) {
  // Validate userIds array
  if (!dto.userIds || !Array.isArray(dto.userIds) || dto.userIds.length === 0) {
    throw new Error('userIds array is required and must contain at least one user ID');
  }
  
  // Remove duplicates and filter out invalid values
  const uniqueUserIds = [...new Set(dto.userIds.filter(id => id && typeof id === 'number' && id > 0))];
  
  if (uniqueUserIds.length === 0) {
    throw new Error('Invalid userIds provided');
  }
  
  // Use provided createdAt or current date
  const createdAt = dto.createdAt || new Date();
  
  // Create schedules for all users
  const schedules = uniqueUserIds.map(userId => 
    this.repo.create({
      userId,
      shiftType: dto.shiftType,
      date: dto.date,
      startTime: dto.startTime,
      endTime: dto.endTime,
      status: dto.status || 'Scheduled',
      departmentId: dto.departmentId || null,
      createdBy: dto.createdBy || null,
      createdAt: createdAt,
    })
  );
  
  const savedSchedules = await this.repo.save(schedules);
  return savedSchedules; // Return array of created schedules
}

// Update schedule by id
update(id: number, dto: UpdateScheduleDto) {
return this.repo.update(id, dto);
}

// Delete schedule by id
delete(id: number) {
return this.repo.delete(id);
}
}
