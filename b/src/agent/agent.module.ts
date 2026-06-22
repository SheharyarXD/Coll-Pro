import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FieldVisitTask } from '../field-visit/entities/field-visit-task.entity';
import { UserModule } from '../user/user.module';
import { AgentController } from './agent.controller';

@Module({
  imports: [
    UserModule,
    TypeOrmModule.forFeature([FieldVisitTask]),
  ],
  controllers: [AgentController],
})
export class AgentModule {}
