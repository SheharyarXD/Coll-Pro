import { forwardRef, Module } from '@nestjs/common';
import { AppGateway } from './app.gateway';
import { UserModule } from './user/user.module';

@Module({
  imports: [forwardRef(() => UserModule)], // because AppGateway needs UserService
  providers: [AppGateway],
  exports: [AppGateway], // export so other modules can inject it
})
export class GatewayModule {}
