import { Module } from '@nestjs/common';
import { ContactNumberService } from './contact-number.service';
import { ContactNumberController } from './contact-number.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContactNumber } from './entities/contact-number.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ContactNumber])],
  controllers: [ContactNumberController],
  providers: [ContactNumberService],
  exports: [ContactNumberService, TypeOrmModule],
})
export class ContactNumberModule {}
