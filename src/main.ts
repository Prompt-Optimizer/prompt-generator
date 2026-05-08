import { NestFactory } from '@nestjs/core';
import { Transport } from '@nestjs/microservices';

import { AppModule } from './app.module';
import { ConfigService } from './config';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);
  const { optimization } = configService.rmq;

  app.connectMicroservice(
    {
      transport: Transport.RMQ,
      options: {
        urls: [optimization.url],
        queue: optimization.queue.name,
        noAck: false,
        queueOptions: {
          durable: true,
          arguments: { 'x-queue-type': optimization.queue.type },
        },
      },
    },
    { inheritAppConfig: true },
  );

  await app.startAllMicroservices();
  await app.listen(configService.port, '0.0.0.0');
}

bootstrap();
