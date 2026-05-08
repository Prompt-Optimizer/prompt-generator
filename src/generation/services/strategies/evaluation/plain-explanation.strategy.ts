import { Injectable } from '@nestjs/common';
import type { PromptGenerateEvent } from '@prompt-optimizer/common-lib/events';

import type { PromptStrategy } from '../interfaces';
import { buildSystemPrompt } from '../base-system-prompt';

@Injectable()
export class PlainExplanationStrategy implements PromptStrategy {
  buildSystemPrompt(event: PromptGenerateEvent): string {
    const description = event.evaluation.description ?? 'no additional context';

    const guidance = [
      '## Evaluation method: Plain Explanation',
      'Generated prompts will be evaluated on explanation quality, clarity, and comprehensiveness.',
      'Focus on creating prompts that produce well-structured, easy-to-understand explanations.',
      'The AI response to each generated prompt should demonstrate deep understanding and logical flow.',
      '',
      `Explanation context: ${description}`,
    ].join('\n');

    return buildSystemPrompt(guidance, event);
  }
}
