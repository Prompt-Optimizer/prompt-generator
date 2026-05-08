import { Injectable } from '@nestjs/common';
import { EvaluationType } from '@prompt-optimizer/common-lib/enums';

import { HardOutputStrategy, ParamBuilderStrategy, PlainExplanationStrategy } from './evaluation';
import type { PromptStrategy } from './interfaces';

@Injectable()
export class PromptStrategyFactory {
  private readonly strategies: Map<EvaluationType, PromptStrategy>;

  constructor(
    paramBuilder: ParamBuilderStrategy,
    plainExplanation: PlainExplanationStrategy,
    hardOutput: HardOutputStrategy,
  ) {
    this.strategies = new Map<EvaluationType, PromptStrategy>([
      [EvaluationType.PARAM_BUILDER, paramBuilder],
      [EvaluationType.PLAIN_EXPLANATION, plainExplanation],
      [EvaluationType.HARD_OUTPUT, hardOutput],
    ]);
  }

  get(type: EvaluationType): PromptStrategy {
    const strategy = this.strategies.get(type);

    if (!strategy) {
      throw new Error(`Unsupported evaluation type: ${type}`);
    }

    return strategy;
  }
}
