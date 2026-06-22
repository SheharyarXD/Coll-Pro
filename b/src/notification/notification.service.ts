import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Notification } from './entities/notification.entity';
import { NotificationAttachment } from './entities/notification-attachment.entity';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { User } from 'src/user/entities/user.entity';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Notification)
    private notificationRepo: Repository<Notification>,
    @InjectRepository(NotificationAttachment)
    private attachmentRepo: Repository<NotificationAttachment>,
  ) {}

  // async create(dto: CreateNotificationDto, userId: string, username: string) {
  //   console.log("------------------------------------------------------------------------")
  //   console.log(dto);
  //   console.log(userId);
  //   const notification = this.notificationRepo.create({
  //     ...dto,
  //     userId,
  //     createdBy: username,
  //     updatedBy: username,
  //   });

  //   if (dto.attachments?.length) {
  //     notification.attachments = dto.attachments.map((a) =>
  //       this.attachmentRepo.create(a),
  //     );
  //   }

  //   return this.notificationRepo.save(notification);
  // }

  async create(
    dto: CreateNotificationDto,
    userIds: number[],
    username: string,
  ) {
    console.log('📦 Creating notification for users:', userIds);

    const users = await this.userRepo.findBy({
      id: In(userIds),
    });

    if (!users.length) {
      throw new NotFoundException('Users not found');
    }

    const notification = this.notificationRepo.create({
      ...dto,
      users,
      createdBy: username,
      updatedBy: username,
    });

    if (dto.attachments?.length) {
      notification.attachments = dto.attachments.map((a) =>
        this.attachmentRepo.create(a),
      );
    }

    return this.notificationRepo.save(notification);
  }

  // async findForUser(userId: string,userName: string) {
  //   const numericUserId = Number(userId);

  //   const user = await this.userRepo.findOne({
  //     where: { id: numericUserId },
  //     relations: ['role'],
  //   });

  //   if (!user) {
  //     return [];
  //   }

  //   if (user.role?.id === 1) {
  //     return this.notificationRepo.find({
  //       relations: ['attachments'],
  //       order: { date: 'DESC' },
  //     });
  //   }

  //   const queryBuilder = this.notificationRepo.createQueryBuilder('notification')
  //   .leftJoinAndSelect('notification.attachments', 'attachments')
  //   .where('notification.userId = :userId', { userId })
  //   .orWhere('notification.sender = :userName', { userName: userName || user.name || '' })
  //   .orWhere('notification.recipient = :userName', { userName: userName || user.name || '' })
  //   .orderBy('notification.date', 'DESC');

  // return queryBuilder.getMany();

  //   // return this.notificationRepo.find({
  //   //   where: { userId },
  //   //   relations: ['attachments'],
  //   //   order: { date: 'DESC' },
  //   // });
  // }
  async findForUser(userId: string, userName: string) {
    const numericUserId = Number(userId);

    const user = await this.userRepo.findOne({
      where: { id: numericUserId },
      relations: ['role'],
    });

    if (!user) return [];

    if (user.role?.id === 1) {
      return this.notificationRepo.find({
        relations: ['attachments', 'users'],
        order: { date: 'DESC' },
      });
    }

    return this.notificationRepo
      .createQueryBuilder('notification')
      .leftJoin('notification.users', 'user')
      .leftJoinAndSelect('notification.attachments', 'attachments')
      .where('user.id = :userId', { userId: numericUserId })
      .orderBy('notification.date', 'DESC')
      .getMany();
  }

  async markAsRead(id: number) {
    const notif = await this.notificationRepo.findOne({
      where: { id },
    });
    if (!notif) throw new NotFoundException('Notification not found');
    notif.status = 'read';

    return this.notificationRepo.save(notif);
  }

  async remove(id: number) {
    const notif = await this.notificationRepo.findOne({ where: { id } });
    if (!notif) throw new NotFoundException('Notification not found');

    await this.notificationRepo.remove(notif);
    return { success: true };
  }

  async clearOne(id: number) {
    const notif = await this.notificationRepo.findOne({ where: { id } });
    if (!notif) throw new NotFoundException('Notification not found');

    notif.cleared = true;
    return this.notificationRepo.save(notif);
  }

  async clearAll(userId: string) {
    // const res=  await this.notificationRepo.update({ userId }, { cleared: true });
    return { message: 'All notifications cleared' };
  }
}
