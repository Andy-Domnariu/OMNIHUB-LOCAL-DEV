import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PostCloudbedsWebhookUseCase } from './post-cloudbeds-webhook.use-case';
import { PostCloudbedsWebhookDto } from './post-cloudbeds-webhook.dto';

@ApiTags('Cloudbeds Webhook')
@Controller('api/cloudbeds/webhook')
export class PostCloudbedsWebhookController {
  constructor(
    private readonly postCloudbedsWebhookUseCase: PostCloudbedsWebhookUseCase,
  ) { }

  @Post()
  @ApiOperation({ summary: 'Receive reservation webhook from Cloudbeds' })
  @ApiResponse({ status: 200, description: 'Webhook received and processed successfully.' })
  async cloudbedsWebhook(
    @Body() postCloudbedsWebhookDto: PostCloudbedsWebhookDto,
  ): Promise<any> {
    return this.postCloudbedsWebhookUseCase.execute(postCloudbedsWebhookDto);
  }
}
