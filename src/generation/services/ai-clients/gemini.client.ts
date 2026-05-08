import { GoogleGenerativeAI } from '@google/generative-ai';
import { Injectable, Logger } from '@nestjs/common';

import { ConfigService } from '@app/config';

import { CostService } from '../cost';

import type { AiProviderClient, GenerationResult } from './interfaces';

@Injectable()
export class GeminiClient implements AiProviderClient {
  private readonly logger = new Logger(GeminiClient.name);
  private readonly client: GoogleGenerativeAI;
  private readonly model: string;

  constructor(
    private readonly config: ConfigService,
    private readonly costService: CostService,
  ) {
    const { apiKey, model } = this.config.ai.gemini;
    this.client = new GoogleGenerativeAI(apiKey);
    this.model = model;
  }

  async generate(systemPrompt: string, userMessage: string): Promise<GenerationResult> {
    const start = Date.now();

    const generativeModel = this.client.getGenerativeModel({
      model: this.model,
      systemInstruction: systemPrompt,
      generationConfig: { responseMimeType: 'application/json' },
    });

    const result = await generativeModel.generateContent(userMessage);
    const response = result.response;

    const executionTimeMs = Date.now() - start;
    const content = response.text();
    const usage = response.usageMetadata;
    const inputTokens = usage?.promptTokenCount ?? 0;
    const cachedInputTokens = usage?.cachedContentTokenCount ?? 0;
    const outputTokens = usage?.candidatesTokenCount ?? 0;

    return {
      generatedPrompts: this.parsePrompts(content),
      model: this.model,
      tokenUsage: { input: inputTokens, output: outputTokens, cachedInput: cachedInputTokens },
      cost: this.costService.calculateCost({ model: this.model, inputTokens, cachedInputTokens, outputTokens }),
      executionTimeMs,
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
      this.logger.warn('Failed to parse Gemini response as JSON');
    }

    return [content];
  }
}
