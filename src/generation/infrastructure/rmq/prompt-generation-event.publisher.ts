import { Inject, Injectable } from '@nestjs/common';
import type { PromptGeneratedEvent } from '@prompt-optimizer/common-lib/events';
import { RmqPublisher } from '@prompt-optimizer/common-lib/rmq';

import { ROUTING_KEYS } from '../../constants';

import { PROMPT_GENERATION_PUBLISHER } from './constants/rmq.tokens';

@Injectable()
export class PromptGenerationEventPublisher {
  constructor(@Inject(PROMPT_GENERATION_PUBLISHER) private readonly publisher: RmqPublisher) {}

  publishPromptGenerated(event: PromptGeneratedEvent): void {
    this.publisher.publish(ROUTING_KEYS.PROMPT_GENERATED, event);
  }
}
