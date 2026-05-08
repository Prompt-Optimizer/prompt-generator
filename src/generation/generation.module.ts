import { Module } from '@nestjs/common';
import { RmqModule } from '@prompt-optimizer/common-lib/rmq';
import { RmqTopologyModule } from '@prompt-optimizer/common-lib/rmq-topology';

import { ConfigModule, ConfigService } from '@app/config';

import { ROUTING_KEYS } from './constants';
import { PromptGenerateHandler } from './handlers';
import { FilePricingRepository, PROMPT_GENERATION_PUBLISHER, PromptGenerationEventPublisher } from './infrastructure';
import {
  AiClientFactory,
  AnthropicClient,
  CostService,
  GeminiClient,
  HardOutputStrategy,
  OpenaiClient,
  PRICING_REPOSITORY,
  ParamBuilderStrategy,
  PlainExplanationStrategy,
  PromptStrategyFactory,
} from './services';
import { GenerationRmqController } from './ui';

@Module({
  imports: [
    ConfigModule,
    RmqModule.registerAsync({
      token: PROMPT_GENERATION_PUBLISHER,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        url: config.rmq.promptGeneration.url,
        exchange: config.rmq.promptGeneration.exchange,
      }),
    }),
    RmqTopologyModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        bindings: [
          {
            url: config.rmq.optimization.url,
            exchange: config.rmq.optimization.exchange,
            queue: config.rmq.optimization.queue,
            routingKey: ROUTING_KEYS.PROMPT_GENERATE,
          },
        ],
      }),
    }),
  ],
  controllers: [GenerationRmqController],
  providers: [
    { provide: PRICING_REPOSITORY, useClass: FilePricingRepository },
    CostService,
    OpenaiClient,
    AnthropicClient,
    GeminiClient,
    AiClientFactory,
    ParamBuilderStrategy,
    PlainExplanationStrategy,
    HardOutputStrategy,
    PromptStrategyFactory,
    PromptGenerateHandler,
    PromptGenerationEventPublisher,
  ],
})
export class GenerationModule {}
