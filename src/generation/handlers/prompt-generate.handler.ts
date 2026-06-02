import { Injectable, Logger } from '@nestjs/common';
import type { PromptGenerateEvent } from '@prompt-optimizer/common-lib/events';
import { v4 as uuidv4 } from 'uuid';

import { ConfigService } from '@app/config';

import { PromptGenerationEventPublisher } from '../infrastructure/rmq';
import { AiClientFactory, PromptStrategyFactory } from '../services';

@Injectable()
export class PromptGenerateHandler {
  private readonly logger = new Logger(PromptGenerateHandler.name);

  constructor(
    private readonly promptStrategyFactory: PromptStrategyFactory,
    private readonly aiClientFactory: AiClientFactory,
    private readonly eventPublisher: PromptGenerationEventPublisher,
    private readonly config: ConfigService,
  ) {}

  async execute(event: PromptGenerateEvent): Promise<void> {
    this.logger.log(`Generating prompts for run=${event.runId} provider=${event.provider}`);

    const strategy = this.promptStrategyFactory.get(event.evaluation.type);
    const client = this.aiClientFactory.get(event.provider);
    const systemPrompt = strategy.buildSystemPrompt(event);

    const result = await this.executeWithRetry(async () => {
      const res = await client.generate(systemPrompt, 'Generate the optimized prompt variants now.');

      if (res.generatedPrompts.length === 0) {
        throw new Error(`Provider ${event.provider} returned 0 prompts, retrying`);
      }

      return res;
    });

    const prompts = result.generatedPrompts.slice(0, event.promptsPerProvider);
    const promptCount = prompts.length;
    const metadata = {
      tokenUsage: {
        input: Math.round(result.tokenUsage.input / promptCount),
        output: Math.round(result.tokenUsage.output / promptCount),
        cachedInput: Math.round(result.tokenUsage.cachedInput / promptCount),
      },
      cost: result.cost / promptCount,
      executionTimeMs: result.executionTimeMs,
    };

    let publishedCount = 0;

    for (const generatedPrompt of prompts) {
      const promptId = uuidv4();
      const basePayload = {
        runId: event.runId,
        userId: event.userId,
        timestamp: new Date().toISOString(),
        promptId,
        generatedPrompt,
        model: result.model,
        evaluation: event.evaluation,
        metadata,
      };

      if (event.evaluationModels?.length) {
        for (const evaluationModel of event.evaluationModels) {
          this.eventPublisher.publishPromptGenerated({ ...basePayload, testId: uuidv4(), evaluationModel });
          publishedCount++;
        }
      } else {
        const testsPerPrompt = event.testsPerPrompt ?? 1;
        for (let i = 0; i < testsPerPrompt; i++) {
          this.eventPublisher.publishPromptGenerated({ ...basePayload, testId: uuidv4() });
          publishedCount++;
        }
      }
    }

    this.logger.log(
      `Published ${publishedCount} evaluation events for ${result.generatedPrompts.length} prompts, run=${event.runId} provider=${event.provider}`,
    );
  }

  private async executeWithRetry<T>(fn: () => Promise<T>): Promise<T> {
    const maxRetries = this.config.generation.maxRetries;
    let lastError = new Error('Generation failed after all retries');

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        if (attempt < maxRetries) {
          const delay = Math.min(1000 * 2 ** attempt, 10_000);
          this.logger.warn(`Attempt ${attempt + 1} failed, retrying in ${delay}ms: ${lastError.message}`);
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }

    throw lastError;
  }
}
