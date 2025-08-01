import { Module } from '@nestjs/common';
import { OmniCardServiceCardModule } from './card/omni-card-service-card.module';

@Module({
  imports: [OmniCardServiceCardModule],
  controllers: [],
  providers: [],
  exports: [OmniCardServiceCardModule],
})
export class OmniCardServiceModule { }