import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { json } from 'express';
import { AppModule } from './app.module';

async function bootstrap() {
  process.env.PEER_EVENTS_URL = process.env.STUDENT_PEER_EVENTS_URL || 'http://localhost:5000/v1/events/relay';
  const app = await NestFactory.create(AppModule);
  app.useWebSocketAdapter(new IoAdapter(app));

  app.use(json({ limit: '50mb' }));

  app.enableCors({
    origin: process.env.CORS_ORIGINS?.split(',') ?? ['http://localhost:4200', 'http://localhost:2000'],
    credentials: true,
  });

  app.enableVersioning({
    type: VersioningType.URI,
    prefix: 'v',
    defaultVersion: '1',
  });

  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );

  const config = new DocumentBuilder()
    .setTitle('Waseet Student API')
    .setDescription('Waseet EdTech Platform — Student Microservice')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  const port = process.env.STUDENT_PORT ?? 5001;
  await app.listen(port);
  console.log(`Student API running on http://localhost:${port}`);
}

bootstrap();
