import { Controller, UseInterceptors } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { RmqAckInterceptor } from '@prompt-optimizer/common-lib/rmq';

import { ROUTING_KEYS } from '../constants';
import { PromptGenerateHandler } from '../handlers';

import { PromptGenerateEventDto } from './dto';

@Controller()
@UseInterceptors(RmqAckInterceptor)
export class GenerationRmqController {
  constructor(private readonly handler: PromptGenerateHandler) {}

  @MessagePattern(ROUTING_KEYS.PROMPT_GENERATE)
  async handlePromptGenerate(@Payload() event: PromptGenerateEventDto): Promise<void> {
    await this.handler.execute(event);
  }
}
