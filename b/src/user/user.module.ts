import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountModule } from '../account/account.module';
import { BranchModule } from '../branch/branch.module';
import { CallRecord } from '../call-record/entities/call-record.entity';
import { ClientModule } from '../client/client.module';
import { FieldVisitTask } from '../field-visit/entities/field-visit-task.entity';
import { NoteModule } from '../note/note.module';
import { RoleModule } from '../role/role.module';
import { User } from './entities/user.entity';
import { UserController } from './user.controller';
import { UserService } from './user.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, FieldVisitTask, CallRecord]),
    RoleModule,
    BranchModule,
    ClientModule,
    forwardRef(() => NoteModule),
    forwardRef(() => AccountModule),
  ],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService, TypeOrmModule],
})
export class UserModule {}
