import { Injectable, Logger } from '@nestjs/common';
import OpenAI from 'openai';

import { ConfigService } from '@app/config';

import { CostService } from '../cost';

import type { AiProviderClient, GenerationResult } from './interfaces';

@Injectable()
export class OpenaiClient implements AiProviderClient {
  private readonly logger = new Logger(OpenaiClient.name);
  private readonly client: OpenAI;
  private readonly model: string;

  constructor(
    private readonly config: ConfigService,
    private readonly costService: CostService,
  ) {
    const { apiKey, model } = this.config.ai.openai;
    this.client = new OpenAI({ apiKey });
    this.model = model;
  }

  async generate(systemPrompt: string, userMessage: string): Promise<GenerationResult> {
    const start = Date.now();

    const response = await this.client.chat.completions.create({
      model: this.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      response_format: { type: 'json_object' },
    });

    const executionTimeMs = Date.now() - start;

    return this.buildResult(response, executionTimeMs);
  }

  private buildResult(response: OpenAI.Chat.Completions.ChatCompletion, executionTimeMs: number): GenerationResult {
    const content = response.choices[0]?.message?.content ?? '[]';
    const tokens = this.extractTokenUsage(response.usage);

    return {
      generatedPrompts: this.parsePrompts(content),
      model: response.model,
      tokenUsage: tokens,
      cost: this.costService.calculateCost({
        model: response.model,
        inputTokens: tokens.input,
        cachedInputTokens: tokens.cachedInput,
        outputTokens: tokens.output,
      }),
      executionTimeMs,
    };
  }

  private extractTokenUsage(usage: OpenAI.Chat.Completions.ChatCompletion['usage']): GenerationResult['tokenUsage'] {
    return {
      input: usage?.prompt_tokens ?? 0,
      output: usage?.completion_tokens ?? 0,
      cachedInput: usage?.prompt_tokens_details?.cached_tokens ?? 0,
    };
  }

  private parsePrompts(content: string): string[] {
    try {
      const parsed: unknown = JSON.parse(content);

      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string => typeof item === 'string');
      }

      if (typeof parsed === 'object' && parsed !== null) {
        const values = Object.values(parsed);
        const first = values.find((v) => Array.isArray(v));
        if (Array.isArray(first)) {
          return first.filter((item): item is string => typeof item === 'string');
        }
      }
    } catch {
      this.logger.warn('Failed to parse OpenAI response as JSON');
    }

    return [content];
  }
}
