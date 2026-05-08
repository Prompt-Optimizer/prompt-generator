import { OptimizationType } from '@prompt-optimizer/common-lib/enums';
import type { OptimizationCriterion } from '@prompt-optimizer/common-lib/events';

const CRITERIA_DESCRIPTIONS: Record<OptimizationType, string> = {
  [OptimizationType.QUALITY]: 'maximize clarity, depth, specificity and overall response quality',
  [OptimizationType.SPEED]: 'minimize prompt length and tokens while preserving core intent',
  [OptimizationType.COST]: 'reduce total token count to lower API cost per request',
  [OptimizationType.TOKEN_USAGE]: 'ultra-concise prompting with minimal token footprint',
};

const formatCriteria = (criteria: OptimizationCriterion[]): string => {
  const sorted = [...criteria].sort((a, b) => b.weight - a.weight);

  return sorted.map((c) => `- ${c.type} (weight: ${c.weight}): ${CRITERIA_DESCRIPTIONS[c.type] ?? c.type}`).join('\n');
};

export const buildSystemPrompt = (
  strategyGuidance: string,
  event: { promptsPerProvider: number; optimizationCriteria: OptimizationCriterion[]; inputPrompt?: string },
): string => {
  const { promptsPerProvider, optimizationCriteria, inputPrompt } = event;

  const parts = [
    'You are an expert AI prompt engineer specializing in prompt optimization.',
    `Your task is to generate exactly ${promptsPerProvider} distinct, optimized prompt variants.`,
    '',
    strategyGuidance,
    '',
    '## Optimization priorities (ordered by weight):',
    formatCriteria(optimizationCriteria),
    '',
    '## Rules:',
    '- Each variant must be meaningfully different in approach, structure, or phrasing.',
    '- Incorporate prompt engineering best practices: clear instructions, role setting, output constraints.',
  ];

  if (inputPrompt) {
    parts.push('', `## Input prompt (baseline to improve upon):\n"${inputPrompt}"`);
  } else {
    parts.push('- Generate prompts from scratch based on the evaluation context above.');
  }

  parts.push(
    '',
    '## Output format:',
    `Return ONLY a JSON array of exactly ${promptsPerProvider} strings. No commentary, no wrapping object.`,
    '["prompt variant 1", "prompt variant 2", ...]',
  );

  return parts.join('\n');
};
