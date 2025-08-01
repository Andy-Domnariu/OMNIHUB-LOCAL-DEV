import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { GetExistingWebhooksDto } from './get-existing-webhooks.dto';
import { CloudbedsApiClientService } from '../../services/cloudbeds-api-client.service';

@Injectable()
export class GetExistingWebhooksUseCase {
  private readonly logger = new Logger(GetExistingWebhooksUseCase.name);

  constructor(
    private readonly cloudbedsApiClient: CloudbedsApiClientService,
  ) {}

  async execute(getExistingWebhooksDto: GetExistingWebhooksDto): Promise<any> {
    try {
      const { cloudbedsApiKey, propertyId, status } = getExistingWebhooksDto;

      this.logger.debug(`Getting existing webhooks for property ${propertyId}`);

      // 1. Construir query parameters
      const queryParams: any = {
        property_id: propertyId,
      };

      if (status) {
        queryParams.status = status;
      }

      // 2. Hacer llamada a Cloudbeds API
      const response = await this.cloudbedsApiClient.getWithApiKey('/webhooks', queryParams, cloudbedsApiKey);

      // 3. Procesar respuesta
      const webhooks = response.data || [];
      
      // 4. Enriquecer datos con información útil
      const processedWebhooks = webhooks.map((webhook: any) => ({
        id: webhook.id,
        event: webhook.event,
        url: webhook.url,
        status: webhook.status || 'active',
        created_at: webhook.created_at,
        updated_at: webhook.updated_at,
        propertyId: webhook.property_id,
        // Agregar metadata útil
        isOSAccessEndpoint: webhook.url?.includes('omnihub') || webhook.url?.includes('osaccess'),
        lastTriggered: webhook.last_triggered || null,
      }));

      // 5. Agregar estadísticas útiles
      const stats = {
        total: processedWebhooks.length,
        active: processedWebhooks.filter((w: any) => w.status === 'active').length,
        inactive: processedWebhooks.filter((w: any) => w.status === 'inactive').length,
        osAccessWebhooks: processedWebhooks.filter((w: any) => w.isOSAccessEndpoint).length,
        eventBreakdown: this.getEventBreakdown(processedWebhooks),
      };

      return {
        success: true,
        message: 'Existing webhooks retrieved successfully',
        data: {
          propertyId,
          stats,
          webhooks: processedWebhooks,
        },
      };
    } catch (error) {
      this.logger.error('Error getting existing webhooks:', error);
      throw new BadRequestException(
        `Error getting existing webhooks: ${error.message}`,
      );
    }
  }

  private getEventBreakdown(webhooks: any[]): Record<string, number> {
    const breakdown: Record<string, number> = {};
    
    webhooks.forEach((webhook) => {
      const event = webhook.event || 'unknown';
      breakdown[event] = (breakdown[event] || 0) + 1;
    });

    return breakdown;
  }
}