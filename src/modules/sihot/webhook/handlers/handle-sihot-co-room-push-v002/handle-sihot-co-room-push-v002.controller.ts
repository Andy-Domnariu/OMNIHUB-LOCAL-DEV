import { Controller, Post, Body } from '@nestjs/common';
import { HandleSihotCoRoomPushV002UseCase, HandleSihotCORoomPushV002Dto } from './handle-sihot-co-room-push-v002.use-case';

/**
 * Controller for handling SIHOT CO Room Push notifications
 */
@Controller()
export class HandleSihotCORoomPushV002Controller {
  constructor(
    private readonly handleSihotCoRoomPushV002UseCase: HandleSihotCoRoomPushV002UseCase,
  ) { }

  @Post('sihot/notifications/CO-room-push-v002')
  async handleSihotCORoomPushV002(
    @Body() handleSihotCORoomPushV002Dto: HandleSihotCORoomPushV002Dto,
  ): Promise<void> {
    return this.handleSihotCoRoomPushV002UseCase.execute(handleSihotCORoomPushV002Dto);
  }
}
