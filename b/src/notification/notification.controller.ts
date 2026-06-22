import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Delete,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  // @Post()
  // async create(@Body() body: any) {
  //   try {
  //     console.log('📩 Notification received on backend:', body);

  //     const userId = body?.userId?.toString?.() || '1';
  //     const username = body?.username || 'system';

  //     console.log(
  //       `👤 Creating notification for userId=${userId}, username=${username}`,
  //     );

  //     const notificationData = {
  //       ...body,
  //       type: body?.type || 'inbound',
  //       sender: body?.sender || 'system',
  //       title: body?.title || 'No title',
  //       content: body?.content || 'No content',
  //       attachments: Array.isArray(body?.attachments) ? body.attachments : [],
  //     };

  //     const result = await this.notificationService.create(
  //       notificationData,
  //       userId,
  //       username,
  //     );
  //     console.log('✅ Notification created:', result);
  //     return result;
  //   } catch (error) {
  //     console.error('❌ Notification creation failed:', error);
  //     throw error;
  //   }
  // }

  @Post()
  async create(@Body() body: any) {
    try {
      console.log('📩 Notification received:', body);

      const { userIds, ...notificationData } = body;

      if (!Array.isArray(userIds) || userIds.length === 0) {
        throw new Error('userIds array is required');
      }

      return await this.notificationService.create(
        notificationData,
        userIds,
        body?.sender || 'system',
      );
    } catch (error) {
      console.error('Notification creation failed:', error);
      throw error;
    }
  }

  @Get()
  async findAll(@Req() req) {
    return await this.notificationService.findForUser(
      req.user.id,
      req.user.name || req.user.username,
    );
  }

  @Delete(':id')
  async remove(@Param('id') id: number, @Req() req) {
    return await this.notificationService.remove(id);
  }

  @Patch(':id/mark-read')
  async markNotificationRead(@Param('id') id: number) {
    return await this.notificationService.markAsRead(id);
  }

  @Patch(':id/clear')
  async clearNotification(@Param('id') id: number, @Req() req) {
    return await this.notificationService.clearOne(id);
  }

  @Patch('clear-all')
  async clearAllNotifications(@Req() req) {
    return await this.notificationService.clearAll(req.user.id);
  }
}
