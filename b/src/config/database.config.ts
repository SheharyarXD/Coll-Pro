import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export const DatabaseConfig = {
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: (configService: ConfigService): TypeOrmModuleOptions => {
    const socketPath = configService.get<string>('DB_SOCKET_PATH'); // mysql.sock
    const nodeEnv = configService.get<string>('NODE_ENV', 'production');
    const dbSyncRaw = configService.get<string>('DB_SYNC', 'false');
    const dbSyn = nodeEnv === 'development' && (dbSyncRaw === 'true' || dbSyncRaw === '1');

    const dbConfig: TypeOrmModuleOptions = {
      type: configService.get<'mysql' | 'postgres'>('DB_TYPE', 'mysql'),
      host: configService.get<string>('DB_HOST', 'localhost'),
      port: configService.get<number>('DB_PORT', 3306),
      username: configService.get<string>('DB_USERNAME', 'root'),
      password: configService.get<string>('DB_PASSWORD', 'root'),
      database: configService.get<string>('DB_DATABASE', 'nest'),
      schema: 'public',
      synchronize: dbSyn,
      migrationsRun: false,
      logging: true,
      autoLoadEntities: true,
      entities: [__dirname + '/../**/*.entity{.ts,.js}'],
      connectTimeout: 600000, // 20 seconds
      extra: socketPath
        ? {
            connectionLimit: 100,
            connectTimeout: 600000,
            socketPath,
            enableKeepAlive: true,
          }
        : {
            connectionLimit: 100,
            connectTimeout: 600000,
            enableKeepAlive: true,
          },
    };

    // if (socketPath) {
    //   dbConfig.extra = { ...dbConfig.extra, socketPath };
    // }

    return dbConfig;
  },
};
