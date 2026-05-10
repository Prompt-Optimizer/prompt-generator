import { OptimizationType } from '@prompt-optimizer/common-lib/enums';
import { IsEnum, IsNumber, Max, Min } from 'class-validator';

export class OptimizationCriterionDto {
  @IsEnum(OptimizationType)
  type: OptimizationType;

  @IsNumber()
  @Min(0)
  @Max(1)
  weight: number;
}
