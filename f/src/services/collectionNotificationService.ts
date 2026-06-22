import { useNotificationSync } from '../hooks/useSyncHooks';

export interface CollectionNotification {
  id: string;
  type: 'missed_call' | 'callback_reminder' | 'ptp_expired' | 'ptp_due_today' | 'follow_up_required';
  priority: 'high' | 'medium' | 'low';
  debtorId: string;
  debtorName: string;
  amount?: number;
  scheduledTime?: Date;
  createdAt: Date;
  actionRequired: boolean;
  metadata?: {
    accountNumber?: string;
    phoneNumber?: string;
    lastContactDate?: Date;
    ptpOriginalDate?: Date;
    callbackScheduledBy?: string;
  };
}

export interface MissedCall {
  debtorId: string;
  debtorName: string;
  phoneNumber: string;
  accountNumber: string;
  missedAt: Date;
  callDuration: number;
  callType: 'inbound' | 'outbound';
}

export interface CallbackSchedule {
  debtorId: string;
  debtorName: string;
  scheduledTime: Date;
  scheduledBy: string;
  notes?: string;
  accountNumber: string;
}

export interface PTPRecord {
  debtorId: string;
  debtorName: string;
  amount: number;
  promiseDate: Date;
  createdDate: Date;
  status: 'active' | 'expired' | 'fulfilled' | 'broken';
  accountNumber: string;
}

class CollectionNotificationService {
  private notifications: CollectionNotification[] = [];
  private addNotificationCallback?: (notification: {
    type: 'info' | 'warning' | 'error' | 'success';
    message: string;
  }) => void;

  setNotificationCallback(callback: (notification: {
    type: 'info' | 'warning' | 'error' | 'success';
    message: string;
  }) => void) {
    this.addNotificationCallback = callback;
  }

  // Generate notification for missed calls
  createMissedCallNotification(missedCall: MissedCall): CollectionNotification {
    const notification: CollectionNotification = {
      id: `missed_call_${missedCall.debtorId}_${Date.now()}`,
      type: 'missed_call',
      priority: 'high',
      debtorId: missedCall.debtorId,
      debtorName: missedCall.debtorName,
      createdAt: new Date(),
      actionRequired: true,
      metadata: {
        accountNumber: missedCall.accountNumber,
        phoneNumber: missedCall.phoneNumber,
        lastContactDate: missedCall.missedAt
      }
    };

    this.notifications.push(notification);
    this.sendToNotificationSystem(notification);
    return notification;
  }

  // Generate notification for callback reminders
  createCallbackReminderNotification(callback: CallbackSchedule): CollectionNotification {
    const notification: CollectionNotification = {
      id: `callback_${callback.debtorId}_${Date.now()}`,
      type: 'callback_reminder',
      priority: 'medium',
      debtorId: callback.debtorId,
      debtorName: callback.debtorName,
      scheduledTime: callback.scheduledTime,
      createdAt: new Date(),
      actionRequired: true,
      metadata: {
        accountNumber: callback.accountNumber,
        callbackScheduledBy: callback.scheduledBy
      }
    };

    this.notifications.push(notification);
    this.sendToNotificationSystem(notification);
    return notification;
  }

  // Generate notification for expired PTP
  createPTPExpiredNotification(ptp: PTPRecord): CollectionNotification {
    const notification: CollectionNotification = {
      id: `ptp_expired_${ptp.debtorId}_${Date.now()}`,
      type: 'ptp_expired',
      priority: 'high',
      debtorId: ptp.debtorId,
      debtorName: ptp.debtorName,
      amount: ptp.amount,
      createdAt: new Date(),
      actionRequired: true,
      metadata: {
        accountNumber: ptp.accountNumber,
        ptpOriginalDate: ptp.promiseDate
      }
    };

    this.notifications.push(notification);
    this.sendToNotificationSystem(notification);
    return notification;
  }

  // Generate notification for PTP due today
  createPTPDueTodayNotification(ptp: PTPRecord): CollectionNotification {
    const notification: CollectionNotification = {
      id: `ptp_due_today_${ptp.debtorId}_${Date.now()}`,
      type: 'ptp_due_today',
      priority: 'medium',
      debtorId: ptp.debtorId,
      debtorName: ptp.debtorName,
      amount: ptp.amount,
      createdAt: new Date(),
      actionRequired: true,
      metadata: {
        accountNumber: ptp.accountNumber,
        ptpOriginalDate: ptp.promiseDate
      }
    };

    this.notifications.push(notification);
    this.sendToNotificationSystem(notification);
    return notification;
  }

  // Generate notification for follow-up required
  createFollowUpNotification(debtorId: string, debtorName: string, accountNumber: string): CollectionNotification {
    const notification: CollectionNotification = {
      id: `follow_up_${debtorId}_${Date.now()}`,
      type: 'follow_up_required',
      priority: 'low',
      debtorId,
      debtorName,
      createdAt: new Date(),
      actionRequired: true,
      metadata: {
        accountNumber
      }
    };

    this.notifications.push(notification);
    this.sendToNotificationSystem(notification);
    return notification;
  }

  // Send notification to the main notification system
  private sendToNotificationSystem(notification: CollectionNotification) {
    if (!this.addNotificationCallback) return;

    let notificationType: 'info' | 'warning' | 'error' | 'success' = 'info';
    let message = '';

    switch (notification.type) {
      case 'missed_call':
        notificationType = 'warning';
        message = `Missed call from ${notification.debtorName} - Call back required`;
        break;
      case 'callback_reminder':
        notificationType = 'info';
        const timeStr = notification.scheduledTime?.toLocaleTimeString() || 'scheduled time';
        message = `Callback scheduled for ${notification.debtorName} at ${timeStr}`;
        break;
      case 'ptp_expired':
        notificationType = 'error';
        message = `PTP expired for ${notification.debtorName} - Amount: $${notification.amount?.toFixed(2) || '0.00'}`;
        break;
      case 'ptp_due_today':
        notificationType = 'warning';
        message = `PTP due today for ${notification.debtorName} - Amount: $${notification.amount?.toFixed(2) || '0.00'}`;
        break;
      case 'follow_up_required':
        notificationType = 'info';
        message = `Follow-up required for ${notification.debtorName}`;
        break;
    }

    this.addNotificationCallback({
      type: notificationType,
      message
    });
  }

  // Check for missed calls and create notifications
  checkMissedCalls(missedCalls: MissedCall[]) {
    missedCalls.forEach(call => {
      // Only create notification if it's recent (within last 4 hours)
      const fourHoursAgo = new Date(Date.now() - 4 * 60 * 60 * 1000);
      if (call.missedAt > fourHoursAgo) {
        this.createMissedCallNotification(call);
      }
    });
  }

  // Check for callback reminders
  checkCallbackReminders(callbacks: CallbackSchedule[]) {
    const now = new Date();
    const thirtyMinutesFromNow = new Date(now.getTime() + 30 * 60 * 1000);

    callbacks.forEach(callback => {
      // Create notification 30 minutes before scheduled time
      if (callback.scheduledTime <= thirtyMinutesFromNow && callback.scheduledTime > now) {
        this.createCallbackReminderNotification(callback);
      }
    });
  }

  // Check for expired PTPs
  checkExpiredPTPs(ptps: PTPRecord[]) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    ptps.forEach(ptp => {
      const promiseDate = new Date(ptp.promiseDate);
      promiseDate.setHours(0, 0, 0, 0);

      if (ptp.status === 'active') {
        if (promiseDate < today) {
          // PTP is expired
          this.createPTPExpiredNotification(ptp);
        } else if (promiseDate.getTime() === today.getTime()) {
          // PTP is due today
          this.createPTPDueTodayNotification(ptp);
        }
      }
    });
  }

  // Get all notifications
  getNotifications(): CollectionNotification[] {
    return this.notifications;
  }

  // Clear notification
  clearNotification(id: string) {
    this.notifications = this.notifications.filter(n => n.id !== id);
  }

  // Get notifications by type
  getNotificationsByType(type: CollectionNotification['type']): CollectionNotification[] {
    return this.notifications.filter(n => n.type === type);
  }

  // Get high priority notifications
  getHighPriorityNotifications(): CollectionNotification[] {
    return this.notifications.filter(n => n.priority === 'high');
  }
}

export const collectionNotificationService = new CollectionNotificationService();