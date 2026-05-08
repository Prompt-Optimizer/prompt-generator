import { Module } from '@nestjs/common';
import { RmqTopologyModule } from '@prompt-optimizer/common-lib/rmq-topology';

import { ConfigModule, ConfigService } from './config';

@Module({
  imports: [
    ConfigModule,
    // TODO move it
    RmqTopologyModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        bindings: [
          {
            url: config.rmq.optimization.url,
            exchange: config.rmq.optimization.exchange,
            queue: config.rmq.optimization.queue,
            // TODO change this to constants
            routingKey: 'prompt.generate',
          },
        ],
      }),
    }),
  ],
})
export class AppModule {}
