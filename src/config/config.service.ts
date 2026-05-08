import { Inject, Injectable } from '@nestjs/common';

import { ENV, type Env } from './env.schema';

@Injectable()
export class ConfigService {
  constructor(@Inject(ENV) private readonly env: Env) {}

  get port(): number {
    return this.env.PORT;
  }

  get ai() {
    return {
      openai: {
        apiKey: this.env.OPENAI_API_KEY,
        model: this.env.OPENAI_MODEL,
      },
      anthropic: {
        apiKey: this.env.ANTHROPIC_API_KEY,
        model: this.env.ANTHROPIC_MODEL,
      },
      gemini: {
        apiKey: this.env.GEMINI_API_KEY,
        model: this.env.GEMINI_MODEL,
      },
    };
  }

  get generation() {
    return {
      maxRetries: this.env.GENERATION_MAX_RETRIES,
    };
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
