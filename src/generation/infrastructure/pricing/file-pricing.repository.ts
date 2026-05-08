import * as fs from 'fs';
import * as path from 'path';

import { Injectable, Logger, OnModuleInit } from '@nestjs/common';

import type { ModelPricing, PricingRepository } from '../../services/cost/interfaces';

@Injectable()
export class FilePricingRepository implements PricingRepository, OnModuleInit {
  private readonly logger = new Logger(FilePricingRepository.name);
  private readonly pricingMap = new Map<string, ModelPricing>();

  onModuleInit(): void {
    this.load();
  }

  get(model: string): ModelPricing | undefined {
    return this.pricingMap.get(model);
  }

  private load(): void {
    const filePath = path.join(__dirname, 'model-costs.txt');
    const content = fs.readFileSync(filePath, 'utf-8');

    const lines = content
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'));

    for (const line of lines) {
      const [model, inputCost, cachedCost, outputCost] = line.split('|').map((s) => s.trim());

      if (!model || !inputCost || !cachedCost || !outputCost) continue;

      this.pricingMap.set(model, {
        model,
        inputCostPer1M: parseFloat(inputCost),
        cachedInputCostPer1M: parseFloat(cachedCost),
        outputCostPer1M: parseFloat(outputCost),
      });
    }

    this.logger.log(`Loaded pricing for ${this.pricingMap.size} models from file`);
  }
}
