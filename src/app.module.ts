import { Module } from '@nestjs/common';

import { ConfigModule } from './config';
import { GenerationModule } from './generation/generation.module';

@Module({
  imports: [ConfigModule, GenerationModule],
})
export class AppModule {}
