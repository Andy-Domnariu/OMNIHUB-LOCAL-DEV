import { Controller, Post, Body } from '@nestjs/common';
import { PostSihotSNotificationErrorSetV001RequestDto } from './post-sihot-s-notification-error-set-v001-request.dto';
import { PostSihotSNotificationErrorSetV001RequestUseCase } from './post-sihot-s-notification-error-set-v001-request.use-case';

@Controller()
export class PostSihotSNotificationErrorSetV001RequestController {
  constructor(
    private readonly postSihotSNotificationErrorSetV001RequestUseCase: PostSihotSNotificationErrorSetV001RequestUseCase,
  ) {}

  @Post('sihot/web-services/s-notification-error-set-v001-request')
  async sihotWebhook(
    @Body()
    postSihotSNotificationErrorSetV001RequestDto: PostSihotSNotificationErrorSetV001RequestDto,
  ): Promise<any> {
    return this.postSihotSNotificationErrorSetV001RequestUseCase.execute(
      postSihotSNotificationErrorSetV001RequestDto,
    );
  }
}
