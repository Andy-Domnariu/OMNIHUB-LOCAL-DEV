import { Controller, Post, Body } from '@nestjs/common';
import { PostSihotSNotificationConfirmV001RequestDto } from './post-sihot-s-notification-confirm-v001-request.dto';
import { PostSihotSNotificationConfirmV001RequestUseCase } from './post-sihot-s-notification-confirm-v001-request.use-case';

@Controller()
export class PostSihotSNotificationConfirmV001RequestController {
  constructor(
    private readonly postSihotSNotificationConfirmV001RequestUseCase: PostSihotSNotificationConfirmV001RequestUseCase,
  ) {}

  @Post('sihot/web-services/s-notification-confirm-v001-request')
  async sihotWebhook(
    @Body()
    postSihotSNotificationConfirmV001RequestDto: PostSihotSNotificationConfirmV001RequestDto,
  ): Promise<any> {
    return this.postSihotSNotificationConfirmV001RequestUseCase.execute(
      postSihotSNotificationConfirmV001RequestDto,
    );
  }
}
