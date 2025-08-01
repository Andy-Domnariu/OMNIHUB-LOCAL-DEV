import { Body, Controller, Post } from '@nestjs/common';
import { HandleSihotRMRoomPushV004UseCase } from './handle-sihot-rm-room-push-v004.use-case';

@Controller('sihot/webhook')
export class HandleSihotRMRoomPushV004Controller {
  constructor(
    private readonly handleSihotRMRoomPushV004UseCase: HandleSihotRMRoomPushV004UseCase,
  ) { }

  @Post('rm-room-push-v004')
  async handleRMRoomPush(@Body() notification: any): Promise<void> {
    console.log('notification', notification);
    await this.handleSihotRMRoomPushV004UseCase.execute(notification);
  }
}
