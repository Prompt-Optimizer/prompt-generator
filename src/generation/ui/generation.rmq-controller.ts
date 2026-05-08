import { Controller, UseInterceptors } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import type { PromptGenerateEvent } from '@prompt-optimizer/common-lib/events';
import { RmqAckInterceptor } from '@prompt-optimizer/common-lib/rmq';

import { ROUTING_KEYS } from '../constants';
import { PromptGenerateHandler } from '../handlers';

@Controller()
@UseInterceptors(RmqAckInterceptor)
export class GenerationRmqController {
  constructor(private readonly handler: PromptGenerateHandler) {}

  @MessagePattern(ROUTING_KEYS.PROMPT_GENERATE)
  async handlePromptGenerate(@Payload() event: PromptGenerateEvent): Promise<void> {
    await this.handler.execute(event);
  }
}
