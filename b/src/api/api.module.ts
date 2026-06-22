import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ApiService } from './api.service';

@Module({
  imports: [HttpModule], // 👈 provides HttpService
  providers: [ApiService],
  exports: [ApiService],
})
export class ApiModule {}
