import { Controller, Post, Body } from '@nestjs/common';
import { HandleSihotCiRoomPushV003Dto, HandleSihotCiRoomPushV003UseCase } from './handle-sihot-ci-room-push-v003.use-case';

@Controller()
export class HandleSihotCiRoomPushV003Controller {
  constructor(
    private readonly handleSihotCiRoomPushV003UseCase: HandleSihotCiRoomPushV003UseCase,
  ) { }

  @Post('sihot/notifications/ci-room-push-v003')
  async handleSihotCiRoomPushV003(
    @Body() handleSihotCiRoomPushV003Dto: HandleSihotCiRoomPushV003Dto,
  ): Promise<any> {
    return this.handleSihotCiRoomPushV003UseCase.execute(
      handleSihotCiRoomPushV003Dto,
    );
  }
}
