import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountModule } from '../account/account.module';
import { CallRecord } from '../call-record/entities/call-record.entity';
import { FieldVisitAttachment } from '../field-visit/entities/field-visit-attachment.entity';
import { FieldVisitTask } from '../field-visit/entities/field-visit-task.entity';
import { Note } from '../note/entities/note.entity';
import { SmsLog } from '../sayqal-sms/entities/sms-log.entity';
import { StatusModule } from '../status/status.module';
import { User } from '../user/entities/user.entity';
import { UserModule } from '../user/user.module';
import { CaseCommunicationsService } from './case-communications.service';
import { CaseShareService } from './case-share.service';
import { CaseController } from './case.controller';
import { CaseService } from './case.service';
import { CaseDocument } from './entities/case-document.entity';
import { CaseShare } from './entities/case-share.entity';
import { Case } from './entities/case.entity';
import { ShareController } from './share.controller';
import { Account } from 'src/account/entities/account.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Case,
      Account,
      CaseShare,
      CallRecord,
      Note,
      SmsLog,
      FieldVisitAttachment,
      FieldVisitTask,
      User,
      CaseDocument,
    ]),
    AccountModule,
    UserModule,
    StatusModule,
  ],
  controllers: [CaseController, ShareController],
  providers: [CaseService, CaseShareService, CaseCommunicationsService],
  exports: [CaseService, CaseCommunicationsService, TypeOrmModule],
})
export class CaseModule {}
