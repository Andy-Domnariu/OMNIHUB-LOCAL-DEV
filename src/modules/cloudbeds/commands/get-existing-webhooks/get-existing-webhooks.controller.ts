import { Controller, Get, Query } from '@nestjs/common';
import { GetExistingWebhooksDto } from './get-existing-webhooks.dto';
import { GetExistingWebhooksUseCase } from './get-existing-webhooks.use-case';

@Controller()
export class GetExistingWebhooksController {
  constructor(
    private readonly getExistingWebhooksUseCase: GetExistingWebhooksUseCase,
  ) {}

  @Get('cloudbeds/webhooks')
  async getExistingWebhooks(
    @Query() getExistingWebhooksDto: GetExistingWebhooksDto,
  ): Promise<any> {
    return this.getExistingWebhooksUseCase.execute(getExistingWebhooksDto);
  }
}