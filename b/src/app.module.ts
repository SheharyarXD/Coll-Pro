import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, RouterModule } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { ServeStaticModule } from '@nestjs/serve-static';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerModule } from 'nestjs-pino';
import { AccountModule } from './account/account.module';
import { JobSheetModule } from './job-sheet/job-sheet.module';
import { AgentModule } from './agent/agent.module';
import { ApiModule } from './api/api.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AsteriskDbModule } from './asteriskDB/asteriskDb.module';
import { AuthModule } from './auth/auth.module';
import { BatchModule } from './batch/batch.module';
import { BranchModule } from './branch/branch.module';
import { BusinessSettingModule } from './business-setting/business-setting.module';
import { CallGradingModule } from './call-grading/call-grading.module';
import { CallRecordModule } from './call-record/call-record.module';
import { CampaignModule } from './campaign/campaign.module';
import { CaseModule } from './case/case.module';
import { ClientModule } from './client/client.module';
import { LocaleMiddleware } from './common/middleware/locale.middleware';
import { RequestContextMiddleware } from './common/request-context/request-context.middleware';
import { DatabaseConfig } from './config/database.config';
import { LoggerConfig } from './config/logger.config';
import { RoutesConfig } from './config/routes.config';
import { ContactNumberModule } from './contact-number/contact-number.module';
import { CrmmoduleModule } from './crmmodule/crmmodule.module';
import { CronTestController } from './cron-test/cron-test.controller';
import { AccountMarkCompletedCron } from './cron/account-mark-completed.cron';
import { OverduePromisesCron } from './cron/overdue-promises.cron';
import { FieldVisitModule } from './field-visit/field-visit.module';
import { FileController } from './file/file.controller';
import { FileModule } from './file/file.module';
import { GatewayModule } from './gateway.module';
import { KeywordModule } from './keywords/keyword.module';
import { NoteModule } from './note/note.module';
import { NotificationModule } from './notification/notification.module';
import { PaymentMethodModule } from './payment-method/payment-method.module';
import { PaymentModule } from './payment/payment.module';
import { PermissionModule } from './permission/permission.module';
import { ProductsModule } from './products/products.module';
import { PromisePaymentModule } from './promise-payment/promise-payment.module';
import { RoleModule } from './role/role.module';
import { SmsModule } from './sayqal-sms/sayqal-sms.module';
import { SmsConnectionModule } from './sms-connection/sms-connection.module';
import { SmsTemplateModule } from './sms-template/sms-template.module';
import { StatusModule } from './status/status.module';
import { SystemModule } from './system/system.module';
import { UserModule } from './user/user.module';
import { ViciDialModule } from './vici-dial/vici-dial.module';
import { DepartmentModule } from './department/department.module';
import { ScheduleModules } from './schedule/schedule.module';
import { ReportsModule } from './reports/reports.module';
import { CredentialsModule } from './credentials/credentials.module';

import { join } from 'path';
import { SkipTraceModule } from './skip-trace/skip-trace.module';
import { IvrSettingModule } from './ivr-setting/ivr-setting.module';
import { ContractDocumentsModule } from './contract-documents/contract-documents.module';
import { CasePaymentsModule } from './case-payments/case-payments.module';
import { RequestContextModule } from './common/request-context/request-context.module';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { AuditModule } from './audit/audit.module';
import { ScriptModule } from './script/script.module';
@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', '..', 'uploads'), // Path to your uploads folder
      serveRoot: '/uploads', // Route prefix
    }),
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }), // Load .env globally
    LoggerModule.forRootAsync(LoggerConfig),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync(DatabaseConfig),
    AsteriskDbModule,
    RouterModule.register([
      {
        path: '/dashboard',
        module: AppModule,
      },
      ...RoutesConfig,
    ]),
    AuthModule,
    UserModule,
    BatchModule,
    BranchModule,
    FileModule,
    PermissionModule,
    RoleModule,
    CampaignModule,
    AgentModule,
    BranchModule,
    BusinessSettingModule,
    ClientModule,
    ApiModule,
    ViciDialModule,
    StatusModule,
    CallRecordModule,
    AccountModule,
    PaymentModule,
    NoteModule,
    ContactNumberModule,
    GatewayModule,
    ProductsModule,
    PromisePaymentModule,
    PaymentMethodModule,
    CaseModule,
    SmsConnectionModule,
    SmsTemplateModule,
    KeywordModule,
    SmsModule,
    CallGradingModule,
    KeywordModule,
    SmsModule,
    CrmmoduleModule,
    NotificationModule,
    SystemModule,
    FieldVisitModule,
    DepartmentModule,
    SkipTraceModule,
    ScheduleModules,
    ReportsModule,
    IvrSettingModule,
    CredentialsModule,
    ContractDocumentsModule,
    CasePaymentsModule,
    RequestContextModule,
    AuditModule,
    JobSheetModule,
    ScriptModule
  ],
  controllers: [AppController, FileController, CronTestController],
  providers: [
    AppService,
    OverduePromisesCron,
    AccountMarkCompletedCron,
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
  ],
  exports: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LocaleMiddleware, RequestContextMiddleware).forRoutes('*');
  }
}
