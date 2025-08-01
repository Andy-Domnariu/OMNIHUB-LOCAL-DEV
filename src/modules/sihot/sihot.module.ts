import { Module } from '@nestjs/common';
import { SihotWebhookModule } from './webhook/sihot-webhook.module';

@Module({
  imports: [SihotWebhookModule],
  controllers: [],
  providers: [],
  exports: [],
})
export class SihotModule {}
