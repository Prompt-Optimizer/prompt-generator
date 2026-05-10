import { Injectable } from '@nestjs/common';
import type { PromptGenerateEvent } from '@prompt-optimizer/common-lib/events';

import { buildSystemPrompt } from '../base-system-prompt';
import type { PromptStrategy } from '../interfaces';

@Injectable()
export class HardOutputStrategy implements PromptStrategy {
  buildSystemPrompt(event: PromptGenerateEvent): string {
    const expectedOutput = event.evaluation.expectedOutput ?? 'not specified';

    const guidance = [
      '## Evaluation method: Hard Output Match',
      'Generated prompts will be evaluated by exact match against an expected output.',
      'Focus on creating prompts that produce precise, deterministic, reproducible outputs.',
      'The AI response to each generated prompt must match the expected output as closely as possible.',
      '',
      `Expected output:\n${expectedOutput}`,
    ].join('\n');

    return buildSystemPrompt(guidance, event);
  }
}
