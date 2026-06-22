import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApiCredentials } from './api-credentials.entity';
import { CredentialsService } from './credentials.service';
import { CredentialsController } from './credentials.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ApiCredentials])],
  controllers: [CredentialsController],
  providers: [CredentialsService],
})
export class CredentialsModule {}
