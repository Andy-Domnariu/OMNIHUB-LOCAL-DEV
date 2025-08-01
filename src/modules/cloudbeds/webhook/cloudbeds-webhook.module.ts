import { Module } from '@nestjs/common';
import { PostCloudbedsWebhookController } from './commands/post-cloudbeds-webhook/post-cloudbeds-webhook.controller';
import { PostCloudbedsWebhookUseCase } from './commands/post-cloudbeds-webhook/post-cloudbeds-webhook.use-case';
import { ClientModule } from 'src/modules/core/client/client.module';
import { OSAdminModule } from 'src/modules/services/osadmin/osadmin.module';
import { OSAccessModule } from 'src/modules/services/osaccess/osaccess.module';
import { OSAccessReservaModule } from 'src/modules/services/osaccess/reserva/osaccess-reserva.module';
import { CloudbedsReservationModule } from '../reservation/cloudbeds-reservation.module';
import { WebsocketsModule } from 'src/modules/websockets/websockets.module';

@Module({
  imports: [
    WebsocketsModule,
    ClientModule,
    OSAdminModule,
    OSAccessModule,
    OSAccessReservaModule,
    CloudbedsReservationModule,
  ],
  controllers: [PostCloudbedsWebhookController],
  providers: [PostCloudbedsWebhookUseCase],
  exports: [],
})
export class CloudbedsWebhookModule { }
