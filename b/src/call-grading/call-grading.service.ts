import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CallGrading } from './entities/call-grading.entity';
import { CreateCallGradingDto } from './dto/create-call-grading.dto';
import { UpdateCallGradingDto } from './dto/update-call-grading.dto';
import { CallRecord } from '../call-record/entities/call-record.entity';
import { User } from 'src/user/entities/user.entity';
// import { NotificationService } from '../notification/notification.service';

@Injectable()
export class CallGradingService {
  constructor(
    @InjectRepository(CallGrading)
    private gradingRepo: Repository<CallGrading>,

    @InjectRepository(CallRecord)
    private callRecordRepo: Repository<CallRecord>,
  // private notificationService: NotificationService,
   @InjectRepository(User)
  private userRepo: Repository<User>,
  ) {}
 
async create(createDto: CreateCallGradingDto, jwtUser: any) {

  
  try {
    const callRecord = await this.callRecordRepo.findOne({
      where: { id: createDto.callRecordId },
      relations: ['account'],
    });
    console.log('callRecord:', callRecord);
    if (!callRecord) throw new NotFoundException('Call record not found');

    const grader = await this.userRepo.findOne({ where: { id: jwtUser.id } });
    console.log('grader:', grader);
    if (!grader) throw new NotFoundException('Grading user not found');

    const existing = await this.gradingRepo.findOne({
      where: { callRecord: { id: callRecord.id } },
      relations: ['callRecord', 'gradedBy'],
    });
    console.log('existing grading:', existing);

    let result;
    if (existing) {
      console.log('Updating existing grading...');
      Object.assign(existing, createDto);
      existing.gradedBy = grader;
      result = await this.gradingRepo.save(existing);
    } else {
      console.log('Creating new grading...');
      const newGrade = this.gradingRepo.create({
        ...createDto,
        callRecord,
        gradedBy: grader,
      });
      console.log('newGrade object:', newGrade);
      result = await this.gradingRepo.save(newGrade);
    }

    console.log('Saved grading:', result);
    console.log('--- CREATE END ---');
    return result;
  } catch (err) {
    console.error('Error in create grading:', err);
    throw err;
  }
}




  async findAll(query?: any) {
    const gradings = await this.gradingRepo.find({
      relations: ['callRecord', 'callRecord.account', 'callRecord.agent', 'gradedBy'],
      order: {
        gradedAt: 'DESC',
      },
    });
    return gradings;
  }

  async findByCallRecordId(callRecordId: number) {
    const grading = await this.gradingRepo.findOne({
      where: { callRecord: { id: callRecordId } },
      relations: ['callRecord'],
    });
    if (!grading) throw new NotFoundException('Grading not found');
    return grading;
  }
}
