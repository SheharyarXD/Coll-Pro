import { Global, Module } from '@nestjs/common';
import { AsteriskDbService } from './asteriskDb.service';
@Global()
@Module({
  providers: [AsteriskDbService],
  exports: [AsteriskDbService],
})
export class AsteriskDbModule {}
