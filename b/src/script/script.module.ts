import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Script } from './script.entity';
import { ScriptService } from './script.service';
import { ScriptController } from './script.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Script])],
  providers: [ScriptService],
  controllers: [ScriptController],
  exports: [ScriptService],
})
export class ScriptModule {}