import { Controller, Body, Post } from '@nestjs/common';
import { HandleSihotKeycardCreatePushV003UseCase } from './handle-sihot-keycard-create-push-v003.use-case';

@Controller()
export class HandleSihotKeycardCreatePushV003Controller {
  constructor(
    private readonly handleSihotKeycardCreatePushV003UseCase: HandleSihotKeycardCreatePushV003UseCase,
  ) {}

  @Post('sihot/notifications/ci-room-push-v003')
  async handleSihotKeycardCreatePushV003(
    @Body() handleSihotKeycardCreatePushV003Dto: any,
  ): Promise<any> {
    return this.handleSihotKeycardCreatePushV003UseCase.execute(
      handleSihotKeycardCreatePushV003Dto,
    );
  }
}
