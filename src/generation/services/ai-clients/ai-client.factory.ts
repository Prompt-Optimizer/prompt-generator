import { Injectable } from '@nestjs/common';
import { AiProvider } from '@prompt-optimizer/common-lib/enums';

import { AnthropicClient } from './anthropic.client';
import { GeminiClient } from './gemini.client';
import type { AiProviderClient } from './interfaces';
import { OpenaiClient } from './openai.client';

@Injectable()
export class AiClientFactory {
  private readonly clients: Map<AiProvider, AiProviderClient>;

  constructor(openai: OpenaiClient, anthropic: AnthropicClient, gemini: GeminiClient) {
    this.clients = new Map<AiProvider, AiProviderClient>([
      [AiProvider.OPENAI, openai],
      [AiProvider.ANTHROPIC, anthropic],
      [AiProvider.GEMINI, gemini],
    ]);
  }

  get(provider: AiProvider): AiProviderClient {
    const client = this.clients.get(provider);

    if (!client) {
      throw new Error(`Unsupported AI provider: ${provider}`);
    }

    return client;
  }
}
