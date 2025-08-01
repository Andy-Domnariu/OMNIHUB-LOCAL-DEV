import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { RegisterClientDto } from './register-client.dto';
import { GetOSAccessConfigurationUseCase } from '../../../services/osaccess/configuracion/queries/get-osaccess-configuration/get-osaccess-configuration.use-case';

@Injectable()
export class RegisterClientUseCase {
  private readonly logger = new Logger(RegisterClientUseCase.name);

  constructor(
    private readonly getOSAccessConfigurationUseCase: GetOSAccessConfigurationUseCase,
  ) {}

  async execute(registerClientDto: RegisterClientDto): Promise<any> {
    try {
      const { instance, apikey, cloudbedsApiKey, hotelId, subdominio } = registerClientDto;

      // 1. Obtener configuración del hotel usando OSAccess (esto sería el "GetHotelUseCase")
      const hotelConfig = await this.getOSAccessConfigurationUseCase.execute({
        instance,
        accessToken: apikey,
      });

      this.logger.debug('Hotel configuration retrieved:', hotelConfig);

      // 2. Aquí deberías guardar en BD la configuración del cliente
      // TODO: Implementar guardado en BD del cloudbedsApiKey y asociarlo con el hotel
      // await this.clientRepository.save({ hotelId, instance, cloudbedsApiKey, config: hotelConfig });

      // 3. Retornar confirmación de registro
      return {
        success: true,
        message: 'Cliente Cloudbeds registrado correctamente',
        data: {
          instance,
          hotelId: hotelId || 'auto-generated',
          subdominio: subdominio || instance,
          configuredFeatures: {
            reservations: true,
            webhooks: true,
            doorLocksEnabled: hotelConfig?.dispositivos?.length > 0,
          },
        },
      };
    } catch (error) {
      this.logger.error('Error registering Cloudbeds client:', error);
      throw new BadRequestException(
        `Error registering client: ${error.message}`,
      );
    }
  }
}