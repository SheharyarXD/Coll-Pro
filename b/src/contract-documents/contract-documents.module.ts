import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../user/entities/user.entity';
import { ContractDocumentsController } from './contract-documents.controller';
import { ContractDocumentsService } from './contract-documents.service';
import { ContractDocumentVersion } from './entities/contract-document-version.entity';
import { ContractDocument } from './entities/contract-document.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ContractDocument, ContractDocumentVersion, User])],
  controllers: [ContractDocumentsController],
  providers: [ContractDocumentsService],
})
export class ContractDocumentsModule {}
