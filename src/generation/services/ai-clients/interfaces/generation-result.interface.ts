import type { EventMetadata } from '@prompt-optimizer/common-lib/events';

export interface GenerationResult extends EventMetadata {
  generatedPrompts: string[];
  model: string;
}
