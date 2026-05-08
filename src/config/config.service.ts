import { Inject, Injectable } from '@nestjs/common';

import { ENV, type Env } from './env.schema';

@Injectable()
export class ConfigService {
  constructor(@Inject(ENV) private readonly env: Env) {}

  get port(): number {
    return this.env.PORT;
  }

  get rmq() {
    return {
      promptGeneration: {
        url: this.env.RMQ_PROMPT_GENERATION_URL,
        exchange: {
          name: this.env.RMQ_PROMPT_GENERATION_EXCHANGE_NAME,
          type: this.env.RMQ_PROMPT_GENERATION_EXCHANGE_TYPE,
        },
      },
      optimization: {
        url: this.env.RMQ_OPTIMIZATION_URL,
        exchange: {
          name: this.env.RMQ_OPTIMIZATION_EXCHANGE_NAME,
          type: this.env.RMQ_OPTIMIZATION_EXCHANGE_TYPE,
        },
        queue: {
          name: this.env.RMQ_OPTIMIZATION_QUEUE_NAME,
          type: this.env.RMQ_OPTIMIZATION_QUEUE_TYPE,
        },
      },
    };
  }
}
