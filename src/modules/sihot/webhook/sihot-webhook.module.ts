import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { PostSihotWebhookController } from './commands/post-sihot-webhook/post-sihot-webhook.controller';
import { PostSihotWebhookUseCase } from './commands/post-sihot-webhook/post-sihot-webhook.use-case';
import { ClientModule } from 'src/modules/core/client/client.module';
import { rawXmlMiddleware } from './middlewares/sihot-raw-xml.middleware';
import { OSAdminModule } from 'src/modules/services/osadmin/osadmin.module';
import { OSAccessModule } from 'src/modules/services/osaccess/osaccess.module';
import { PostSihotSAutenticateV003RequestUseCase } from '../commands/post-sihot-s-authenticate-v003-request/post-sihot-s-authenticate-v003-request.use-case';
import { PostSihotSAutenticateV003RequestController } from '../commands/post-sihot-s-authenticate-v003-request/post-sihot-s-authenticate-v003-request.controller';
import { PostSihotSPersonRoompinAssignV001RequestController } from '../commands/post-sihot-s-person-roompin-assign-v001-request/post-sihot-s-person-roompin-assign-v001-request.controller';
import { PostSihotSPersonRoompinAssignV001RequestUseCase } from '../commands/post-sihot-s-person-roompin-assign-v001-request/post-sihot-s-person-roompin-assign-v001-request.use-case';
import { PostSihotSNotificationConfirmV001RequestController } from '../commands/post-sihot-s-notification-confirm-v001-request/post-sihot-s-notification-confirm-v001-request.controller';
import { PostSihotSNotificationConfirmV001RequestUseCase } from '../commands/post-sihot-s-notification-confirm-v001-request/post-sihot-s-notification-confirm-v001-request.use-case';
import { HandleSihotKeycardCreatePushV003UseCase } from './handlers/handle-sihot-keycard-create-push-v003/handle-sihot-keycard-create-push-v003.use-case';
import { ReservationModule } from 'src/modules/core/reservation/reservation.module';
import { PostSihotSNotificationErrorSetV001RequestUseCase } from '../commands/post-sihot-s-notification-error-set-v001-request/post-sihot-s-notification-error-set-v001-request.use-case';
import { PostSihotSNotificationErrorSetV001RequestController } from '../commands/post-sihot-s-notification-error-set-v001-request/post-sihot-s-notification-error-set-v001-request.controller';
import { HandleSihotCiRoomPushV003UseCase } from './handlers/handle-sihot-ci-room-push-v003/handle-sihot-ci-room-push-v003.use-case';
import { HandleSihotCoRoomPushV002UseCase } from './handlers/handle-sihot-co-room-push-v002/handle-sihot-co-room-push-v002.use-case';
import { HandleSihotRMRoomPushV004UseCase } from './handlers/handle-sihot-rm-room-push-v004/handle-sihot-rm-room-push-v004.use-case';
import { HandleSihotRMRoomPushV004Controller } from './handlers/handle-sihot-rm-room-push-v004/handle-sihot-rm-room-push-v004.controller';
@Module({
  imports: [OSAdminModule, OSAccessModule, ClientModule, ReservationModule],
  controllers: [
    PostSihotWebhookController,
    PostSihotSAutenticateV003RequestController,
    PostSihotSNotificationConfirmV001RequestController,
    PostSihotSNotificationErrorSetV001RequestController,
    PostSihotSPersonRoompinAssignV001RequestController,
    HandleSihotRMRoomPushV004Controller,
  ],
  providers: [
    PostSihotWebhookUseCase,
    PostSihotSAutenticateV003RequestUseCase,
    PostSihotSNotificationConfirmV001RequestUseCase,
    PostSihotSNotificationErrorSetV001RequestUseCase,
    PostSihotSPersonRoompinAssignV001RequestUseCase,
    HandleSihotKeycardCreatePushV003UseCase,
    HandleSihotCiRoomPushV003UseCase,
    HandleSihotCoRoomPushV002UseCase,
    HandleSihotRMRoomPushV004UseCase,
  ],
  exports: [
    PostSihotWebhookUseCase,
    PostSihotSAutenticateV003RequestUseCase,
    PostSihotSNotificationConfirmV001RequestUseCase,
    PostSihotSNotificationErrorSetV001RequestUseCase,
    PostSihotSPersonRoompinAssignV001RequestUseCase,
    HandleSihotKeycardCreatePushV003UseCase,
    HandleSihotCiRoomPushV003UseCase,
    HandleSihotCoRoomPushV002UseCase,
    HandleSihotRMRoomPushV004UseCase,
  ],
})
export class SihotWebhookModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(rawXmlMiddleware).forRoutes(PostSihotWebhookController);
  }
}
