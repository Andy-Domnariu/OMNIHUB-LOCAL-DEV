import { Controller, Post, Body } from '@nestjs/common';
import { SubscribeWebhooksDto } from './subscribe-webhooks.dto';
import { SubscribeWebhooksUseCase } from './subscribe-webhooks.use-case';

@Controller()
export class SubscribeWebhooksController {
  constructor(
    private readonly subscribeWebhooksUseCase: SubscribeWebhooksUseCase,
  ) {}

  @Post('cloudbeds/subscribe-webhooks')
  async subscribeWebhooks(
    @Body() subscribeWebhooksDto: SubscribeWebhooksDto,
  ): Promise<any> {
    return this.subscribeWebhooksUseCase.execute(subscribeWebhooksDto);
  }
}