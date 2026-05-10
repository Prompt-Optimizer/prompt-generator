import { Injectable } from '@nestjs/common';
import type { PromptGenerateEvent } from '@prompt-optimizer/common-lib/events';

import { buildSystemPrompt } from '../base-system-prompt';
import type { PromptStrategy } from '../interfaces';

@Injectable()
export class ParamBuilderStrategy implements PromptStrategy {
  buildSystemPrompt(event: PromptGenerateEvent): string {
    const rules = event.evaluation.rules ? JSON.stringify(event.evaluation.rules, null, 2) : 'none specified';

    const guidance = [
      '## Evaluation method: Parameter Builder',
      'Generated prompts will be evaluated by checking whether their outputs satisfy specific parameter rules.',
      'Focus on creating prompts that produce structured, deterministic, rule-adherent outputs.',
      'The AI response to each generated prompt should strictly follow the parameter constraints.',
      '',
      `Parameter rules:\n${rules}`,
    ].join('\n');

    return buildSystemPrompt(guidance, event);
  }
}
