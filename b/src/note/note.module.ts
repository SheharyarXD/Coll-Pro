import { forwardRef, Module } from '@nestjs/common';
import { NoteService } from './note.service';
import { NoteController } from './note.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Note } from './entities/note.entity';
import { AccountModule } from '../account/account.module';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Note]),
    forwardRef(() => AccountModule),
    forwardRef(() => UserModule),
  ],
  controllers: [NoteController],
  providers: [NoteService],
  exports: [NoteService, TypeOrmModule],
})
export class NoteModule {}
