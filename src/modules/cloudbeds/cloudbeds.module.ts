import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { CloudbedsWebhookModule } from './webhook/cloudbeds-webhook.module';
import { OSAccessReservaModule } from '../services/osaccess/reserva/osaccess-reserva.module';
import { OSAccessHabitacionModule } from '../services/osaccess/habitacion/queries/osaccess-habitacion.module';
import { OSAccessTarjetaHuespedModule } from '../services/osaccess/tarjeta-huesped/osaccess-tarjeta-huesped.module';
import { OSAccessConfigurationModule } from '../services/osaccess/configuracion/osaccess-configuration.module';

// Nuevos comandos siguiendo el patrón de sihot
import { RegisterClientController } from './commands/register-client/register-client.controller';
import { RegisterClientUseCase } from './commands/register-client/register-client.use-case';
import { SubscribeWebhooksController } from './commands/subscribe-webhooks/subscribe-webhooks.controller';
import { SubscribeWebhooksUseCase } from './commands/subscribe-webhooks/subscribe-webhooks.use-case';
import { GetExistingWebhooksController } from './commands/get-existing-webhooks/get-existing-webhooks.controller';
import { GetExistingWebhooksUseCase } from './commands/get-existing-webhooks/get-existing-webhooks.use-case';

// Servicios migrados (mantener solo los necesarios)
import { CloudbedsApiClientService } from './services/cloudbeds-api-client.service';
import { CloudbedsConfigService } from './services/cloudbeds-config.service';

@Module({
  imports: [
    // HTTP para llamadas a Cloudbeds API
    HttpModule,
    
    // Webhook module (mantener para recibir webhooks)
    CloudbedsWebhookModule,
    
    // OSAccess modules (SIN TOCAR - solo importar)
    OSAccessReservaModule,
    OSAccessHabitacionModule, 
    OSAccessTarjetaHuespedModule,
    OSAccessConfigurationModule,
  ],
  controllers: [
    // Nuevos comandos limpios siguiendo patrón sihot
    RegisterClientController,
    SubscribeWebhooksController,
    GetExistingWebhooksController,
  ],
  providers: [
    // Use cases para cada comando
    RegisterClientUseCase,
    SubscribeWebhooksUseCase,
    GetExistingWebhooksUseCase,
    
    // Servicios auxiliares migrados
    CloudbedsApiClientService,
    CloudbedsConfigService,
  ],
  exports: [],
})
export class CloudbedsModule {}