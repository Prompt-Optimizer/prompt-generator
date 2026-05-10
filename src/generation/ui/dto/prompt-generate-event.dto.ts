import { AiProvider } from '@prompt-optimizer/common-lib/enums';
import type { PromptGenerateEvent } from '@prompt-optimizer/common-lib/events';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

import { BaseEventDto } from './base-event.dto';
import { EvaluationConfigDto } from './evaluation-config.dto';
import { OptimizationCriterionDto } from './optimization-criterion.dto';

export class PromptGenerateEventDto extends BaseEventDto implements PromptGenerateEvent {
  @IsOptional()
  @IsString()
  @MinLength(1)
  inputPrompt?: string;

  @IsEnum(AiProvider)
  provider: AiProvider;

  @IsInt()
  @Min(1)
  promptsPerProvider: number;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => OptimizationCriterionDto)
  optimizationCriteria: OptimizationCriterionDto[];

  @ValidateNested()
  @Type(() => EvaluationConfigDto)
  evaluation: EvaluationConfigDto;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  evaluationModels?: string[];

  @IsOptional()
  @IsInt()
  @Min(1)
  testsPerPrompt?: number;
}
