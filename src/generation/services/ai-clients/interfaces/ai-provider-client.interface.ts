import type { GenerationResult } from './generation-result.interface';

export interface AiProviderClient {
  generate(systemPrompt: string, userMessage: string): Promise<GenerationResult>;
}
