import Anthropic from '@anthropic-ai/sdk';
import { Injectable, Logger } from '@nestjs/common';

import { ConfigService } from '@app/config';

import { CostService } from '../cost';

import type { AiProviderClient, GenerationResult } from './interfaces';

@Injectable()
export class AnthropicClient implements AiProviderClient {
  private readonly logger = new Logger(AnthropicClient.name);
  private readonly client: Anthropic;
  private readonly model: string;

  constructor(
    private readonly config: ConfigService,
    private readonly costService: CostService,
  ) {
    const { apiKey, model } = this.config.ai.anthropic;
    this.client = new Anthropic({ apiKey });
    this.model = model;
  }

  async generate(systemPrompt: string, userMessage: string): Promise<GenerationResult> {
    const start = Date.now();

    const response = await this.client.messages.create({
      model: this.model,
      max_tokens: 4096,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    });

    const executionTimeMs = Date.now() - start;
    const textBlock = response.content.find((block) => block.type === 'text');
    const content = textBlock?.text ?? '[]';

    const cachedInputTokens = (response.usage as { cache_read_input_tokens?: number }).cache_read_input_tokens ?? 0;

    return {
      generatedPrompts: this.parsePrompts(content),
      model: response.model,
      tokenUsage: {
        input: response.usage.input_tokens,
        output: response.usage.output_tokens,
        cachedInput: cachedInputTokens,
      },
      cost: this.costService.calculateCost({
        model: response.model,
        inputTokens: response.usage.input_tokens,
        cachedInputTokens,
        outputTokens: response.usage.output_tokens,
      }),
      executionTimeMs,
    };
  }

  private parsePrompts(content: string): string[] {
    try {
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (!jsonMatch) return [content];

      const parsed: unknown = JSON.parse(jsonMatch[0]);
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string => typeof item === 'string');
      }
    } catch {
      this.logger.warn('Failed to parse Anthropic response as JSON');
    }

    return [content];
  }
}
