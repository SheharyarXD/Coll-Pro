import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
// import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import * as http from 'node:http';
import * as bodyParser from 'body-parser';
// import { Logger } from 'nestjs-pino';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { cleanupOldLogs } from './log-cleanup';
import { PinoLogger } from 'nestjs-pino';

async function bootstrap() {
  cleanupOldLogs({ keepDays: 5 });
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true, // Buffers logs until logger is ready
  });
  // ✅ resolve() because PinoLogger is scoped
  const pino = await app.resolve(PinoLogger);
  // app.useLogger(app.get(pino));
  const configService = app.get(ConfigService); // get instance of ConfigService
  // Apply global exception filter
  app.use(bodyParser.json({ limit: '500mb' }));
  app.use(bodyParser.urlencoded({ limit: '500mb', extended: true }));
  app.useGlobalFilters(new AllExceptionsFilter(pino));
  app.setGlobalPrefix('api');
  // Apply global response interceptor
  // app.useGlobalInterceptors(new ResponseInterceptor());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // remove extra fields
      forbidNonWhitelisted: false, // throw error if extra fields found
      transform: true, // allow plain -> class transformation
      // transformOptions: {
      //   enableImplicitConversion: true, // auto type conversion
      // },
    }),
  );
  // Increase server timeout to 10 minutes
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  const server: http.Server = app.getHttpServer();
  server.setTimeout(120000); // 600,000 ms = 10 min
  app.enableCors({
    origin: [
      configService.get<string>('FRONTEND_URL') || 'http://localhost:5173',
    ],
    credentials: true,
    exposedHeaders: ['Content-Disposition'],
  });

  // Swagger setup
  const config = new DocumentBuilder()
    .setTitle('Coll Pro API')
    .setDescription('The coll pro API description')
    .setVersion('1.0')
    .addTag('Coll Pro')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        in: 'header',
        description: 'Enter JWT token (with or without Bearer prefix)',
      },
      'bearerAuth', // 👈 THIS NAME IS IMPORTANT
    )
    .build();

  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, documentFactory);
  SwaggerModule.setup('swagger', app, documentFactory, {
    jsonDocumentUrl: 'swagger/json',
  });
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
