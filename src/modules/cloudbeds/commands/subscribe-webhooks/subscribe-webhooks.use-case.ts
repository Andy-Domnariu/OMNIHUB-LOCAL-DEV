import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { SubscribeWebhooksDto } from './subscribe-webhooks.dto';
import { CloudbedsApiClientService } from '../../services/cloudbeds-api-client.service';

@Injectable()
export class SubscribeWebhooksUseCase {
  private readonly logger = new Logger(SubscribeWebhooksUseCase.name);

  // Eventos por defecto que son relevantes para OSAccess (EXACTOS de Cloudbeds API)
  private readonly DEFAULT_EVENTS = [
    'reservation.created',
    'reservation.updated',
    'reservation.deleted',
    'reservation.date_changed',
    'reservation.status_changed',
    'reservation.accommodation_changed',
    'doorLockKey.key_requested',
    'doorLockKey.key_cancelled',
  ];

  constructor(
    private readonly cloudbedsApiClient: CloudbedsApiClientService,
  ) {}

  async execute(subscribeWebhooksDto: SubscribeWebhooksDto): Promise<any> {
    try {
      const { cloudbedsApiKey, propertyId, webhookUrl, events, instance } = subscribeWebhooksDto;

      // 1. Inicio del proceso (como en los logs originales)
      this.logger.log('🪝 Iniciando suscripción a todos los webhooks...');
      
      // 2. Obtener webhooks existentes
      this.logger.debug('🔍 Obteniendo suscripciones existentes de webhooks...');
      const existingWebhooks = await this.getExistingWebhooks(cloudbedsApiKey, propertyId);
      this.logger.debug(`📋 Encontradas ${existingWebhooks.length} suscripciones existentes`);

      // 3. Determinar eventos a suscribir
      const eventsToSubscribe = events || this.DEFAULT_EVENTS;
      
      // 4. Mostrar eventos configurados (igual que en logs originales)
      this.logger.debug('📋 Eventos configurados:');
      this.logger.debug(eventsToSubscribe);
      
      // 5. Filtrar eventos que ya no estén suscritos
      const newWebhooks: Array<{event: string, url: string, property_id: string}> = [];
      let existingCount = 0;
      
      for (const event of eventsToSubscribe) {
        const existingWebhook = existingWebhooks.find(
          (webhook: any) => webhook.event === event && webhook.url === webhookUrl
        );

        if (existingWebhook) {
          // Replicar logs exactos del original
          this.logger.debug(`✅ Suscripción existente encontrada: ${event} -> ${webhookUrl}`);
          this.logger.debug(`⏭️ Suscripción ya existe: ${event}`);
          existingCount++;
        } else {
          newWebhooks.push({
            event,
            url: webhookUrl,
            property_id: propertyId,
          });
        }
      }

      // 6. Crear webhooks nuevos
      const results: Array<{event: string, status: string, webhookId?: string, error?: string}> = [];
      for (const webhook of newWebhooks) {
        try {
          this.logger.debug(`🔄 Creando nueva suscripción: ${webhook.event}`);
          const result = await this.createWebhook(cloudbedsApiKey, webhook);
          this.logger.debug(`✅ Nueva suscripción creada: ${webhook.event} -> ${webhookUrl}`);
          results.push({
            event: webhook.event,
            status: 'success',
            webhookId: result.id,
          });
        } catch (error) {
          this.logger.error(`❌ Error creando webhook para evento ${webhook.event}:`, error);
          results.push({
            event: webhook.event,
            status: 'error',
            error: error.message,
          });
        }
      }

      // 7. Log final como en el original
      this.logger.log(`🎉 Suscripción completada: ${newWebhooks.length} nuevas, ${existingCount} existentes`);

      return {
        success: true,
        message: 'Webhook subscription process completed',
        data: {
          propertyId,
          webhookUrl,
          totalEvents: eventsToSubscribe.length,
          newSubscriptions: newWebhooks.length,
          existingSubscriptions: existingCount,
          results,
          // Información adicional como en los logs originales
          configuredEvents: eventsToSubscribe,
          summary: `${newWebhooks.length} nuevas, ${existingCount} existentes`,
        },
      };
    } catch (error) {
      this.logger.error('Error subscribing to webhooks:', error);
      throw new BadRequestException(
        `Error subscribing to webhooks: ${error.message}`,
      );
    }
  }

  private async getExistingWebhooks(apiKey: string, propertyId: string): Promise<any[]> {
    try {
      // Usar método con API key dinámico
      const response = await this.cloudbedsApiClient.getWithApiKey(
        `/webhooks?property_id=${propertyId}`, 
        undefined, 
        apiKey
      );
      const webhooks = response.data || [];
      this.logger.debug(`📋 Webhooks encontrados en Cloudbeds: ${webhooks.length}`);
      return webhooks;
    } catch (error) {
      this.logger.warn(`⚠️ No se pudieron obtener webhooks existentes: ${error.message}`);
      return [];
    }
  }

  private async createWebhook(apiKey: string, webhook: any): Promise<any> {
    // Usar método con API key dinámico
    return this.cloudbedsApiClient.postWithApiKey('/webhooks', webhook, apiKey);
  }
}