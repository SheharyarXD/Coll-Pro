import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class QueueService {
  constructor(
    @InjectQueue('importBatchJob') private importBatchQueue: Queue,
    // @InjectQueue('email-queue') private emailQueue: Queue,
    // @InjectQueue('notification-queue') private notificationQueue: Queue,
    // @InjectQueue('data-processing-queue') private dataProcessingQueue: Queue,
    @InjectQueue('gateway-events-queue') private gatewayEventsQueue: Queue,
  ) {}

  async triggerEvent(event: string, payload: any) {
    await this.gatewayEventsQueue.add('default', { event, payload });
  }
  async addBatchImportJob(data: any) {
    console.log('addBatchImportJob');
    return await this.importBatchQueue.add('default', data, {
      removeOnComplete: true,
      removeOnFail: true,
    }); // 'process-data-job' is the job name
  }

  // Add email job
  // async addEmailJob(data: any) {
  //   return await this.emailQueue.add('send-email', data, {
  //     delay: 1000, // 1 second delay
  //     attempts: 3, // Retry 3 times on failure
  //     backoff: 5000, // 5 seconds between retries
  //     removeOnComplete: true, // Remove job when completed
  //   });
  // }
  // Add notification job
  // async addNotificationJob(data: any) {
  //   return await this.notificationQueue.add('send-notification', data, {
  //     attempts: 3,
  //     removeOnComplete: true,
  //   });
  // }
  //
  // // Add data processing job
  // async addDataProcessingJob(data: any) {
  //   return await this.dataProcessingQueue.add('process-data', data, {
  //     attempts: 3,
  //     removeOnComplete: true,
  //   });
  // }
  //
  // // Add multiple jobs in bulk
  // async addBulkJobs(jobs: any[]) {
  //   const emailJobs = jobs.map((job) => ({
  //     name: 'send-email',
  //     data: job,
  //     opts: { removeOnComplete: true },
  //   }));
  //
  //   return await this.emailQueue.addBulk(emailJobs);
  // }
  //
  // // Get queue metrics
  // async getQueueMetrics() {
  //   const [emailMetrics, notificationMetrics, dataMetrics] = await Promise.all([
  //     this.emailQueue.getJobCounts(),
  //     this.notificationQueue.getJobCounts(),
  //     this.dataProcessingQueue.getJobCounts(),
  //   ]);
  //
  //   return { emailMetrics, notificationMetrics, dataMetrics };
  // }
}
