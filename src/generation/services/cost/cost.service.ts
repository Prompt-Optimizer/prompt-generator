import { Inject, Injectable, Logger } from '@nestjs/common';

import { PRICING_REPOSITORY, type PricingRepository } from './interfaces';

@Injectable()
export class CostService {
  private readonly logger = new Logger(CostService.name);

  constructor(@Inject(PRICING_REPOSITORY) private readonly pricingRepository: PricingRepository) {}

  calculateCost(model: string, inputTokens: number, outputTokens: number): number {
    const pricing = this.pricingRepository.get(model);

    if (!pricing) {
      this.logger.warn(`No pricing data for model "${model}", returning 0`);

      return 0;
    }

    return (inputTokens / 1_000_000) * pricing.inputCostPer1M + (outputTokens / 1_000_000) * pricing.outputCostPer1M;
  }
}
