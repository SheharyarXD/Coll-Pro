import { ConfigModule, ConfigService } from '@nestjs/config';

export const redisConfig = {
  imports: [ConfigModule],
  useFactory: async (configService: ConfigService) => ({
    connection: {
      url: configService.get<string>('REDIS_URL'),
      // host: configService.get<string>('redis.host'),
      // port: configService.get<number>('redis.port'),
      // password: configService.get<string>('redis.password'),
    },
  }),
  inject: [ConfigService],
};
