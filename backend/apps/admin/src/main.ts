import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { json } from 'express';
import { AppModule } from './app.module';

async function bootstrap() {
  process.env.PEER_EVENTS_URL = process.env.ADMIN_PEER_EVENTS_URL || 'http://localhost:5001/v1/events/relay';
  const app = await NestFactory.create(AppModule);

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
    .setTitle('Waseet Admin API')
    .setDescription('Waseet EdTech Platform — Admin Microservice')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  app.use(json({ limit: '50mb' }));

  const port = process.env.ADMIN_PORT ?? 5000;
  app.useWebSocketAdapter(new IoAdapter(app));
  await app.listen(port);
  console.log(`Admin API running on http://localhost:${port}`);
}

bootstrap();
