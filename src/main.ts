import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug'],
  });

  const config = app.get(ConfigService);
  const port = config.get<number>('port') || 3000;

  // Global prefix
  app.setGlobalPrefix('api');

  // Global validation pipe
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: { enableImplicitConversion: true },
  }));

  // CORS
  app.enableCors({ origin: config.get('frontendUrl') || '*', credentials: true });

  // Swagger docs
  const swaggerConfig = new DocumentBuilder()
    .setTitle('VoxDesk API')
    .setDescription('AI-Powered Call Center Intelligence Platform — REST API Reference')
    .setVersion('1.0.0')
    .addTag('Calls', 'Twilio call management')
    .addTag('Transcription', 'Real-time call transcription')
    .addTag('Tickets', 'Support ticket management')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(port);

  const logger = new Logger('Bootstrap');
  logger.log(`🎙️  VoxDesk API running on: http://localhost:${port}/api`);
  logger.log(`📚 Swagger docs at:         http://localhost:${port}/api/docs`);
}

bootstrap();
