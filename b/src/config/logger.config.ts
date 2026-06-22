// src/logger/logger.config.ts
import { Params } from 'nestjs-pino';
import pino from 'pino';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { LoggerModuleAsyncParams } from 'nestjs-pino';

function ensureLogsDir() {
  const dir = path.resolve(process.cwd(), 'logs');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function getLogDestination() {
  const today = new Date().toISOString().split('T')[0];
  const dir = ensureLogsDir();
  return path.join(dir, `app-${today}.log`);
}

export const LoggerConfig: LoggerModuleAsyncParams = {
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: (config: ConfigService): Params => {
    const nodeEnv = config.get<string>('NODE_ENV') || 'development';
    const isProd = nodeEnv === 'production';
    console.log('isProd', isProd);
    const level =
      config.get<string>('LOGGER_LEVEL') || (isProd ? 'info' : 'debug');

    return {
      pinoHttp: isProd
        ? {
            level,
            base: undefined,
            timestamp: pino.stdTimeFunctions.isoTime,
            stream: pino.destination({
              dest: getLogDestination(),
              sync: false,
            }),
          }
        : {
            level,
            base: undefined,
            transport: {
              target: 'pino-pretty',
              options: {
                colorize: true,
                translateTime: 'yyyy-mm-dd HH:MM:ss',
                ignore: 'pid,hostname',
              },
            },
          },
    };
  },
};
