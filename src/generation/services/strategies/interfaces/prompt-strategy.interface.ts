import type { PromptGenerateEvent } from '@prompt-optimizer/common-lib/events';

export interface PromptStrategy {
  buildSystemPrompt(event: PromptGenerateEvent): string;
}
