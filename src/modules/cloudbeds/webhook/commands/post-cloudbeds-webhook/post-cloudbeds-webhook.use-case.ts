import { Injectable, BadRequestException } from '@nestjs/common';
import { PostCloudbedsWebhookDto } from './post-cloudbeds-webhook.dto';
import { GetClientUseCase } from 'src/modules/core/client/queries/get-client/get-client.use-case';
import { GetOSAdminClientByIntegrationUseCase } from 'src/modules/services/osadmin/client/queries/get-osadmin-client-by-integration/get-osadmin-client-by-integration.use-case';
import { GetOSAccessConfigurationUseCase } from 'src/modules/services/osaccess/configuracion/queries/get-osaccess-configuration/get-osaccess-configuration.use-case';
import { GetReservationUseCase } from 'src/modules/cloudbeds/reservation/queries/get-reservation/get-reservation.use-case';
import { WebsocketsGateway } from 'src/modules/websockets/websockets.gateway';
import { GetOSAccessHabitacionUseCase } from 'src/modules/services/osaccess/habitacion/queries/get-osaccess-habitacion/get-osaccess-habitacion.use-case';

@Injectable()
export class PostCloudbedsWebhookUseCase {
  constructor(
    private readonly getClientUseCase: GetClientUseCase,
    private readonly getOSAdminClientByIntegrationUseCase: GetOSAdminClientByIntegrationUseCase,
    private readonly getOSAccessConfigurationUseCase: GetOSAccessConfigurationUseCase,
    private readonly getReservationUseCase: GetReservationUseCase,
    private readonly websocketsGateway: WebsocketsGateway,
    private readonly getOSAccessHabitacionUseCase: GetOSAccessHabitacionUseCase,
  ) { }

  async execute(postCloudbedsWebhookDto: PostCloudbedsWebhookDto): Promise<any> {
    console.log('=================================================');
    console.log('📦 PROCESANDO WEBHOOK DE CLOUDBEDS');
    console.log('postCloudbedsWebhookDto', JSON.stringify(postCloudbedsWebhookDto, null, 2));
    console.log('=================================================');

    const { propertyID, reservationID } = postCloudbedsWebhookDto;

    // Generamos el integrationId
    const integrationId = 'cloudbeds_' + propertyID;
    console.log('IntegrationId: ', integrationId);

    // Buscamos el cliente en OSAdmin
    const osadminClient = await this.getOSAdminClientByIntegrationUseCase.execute({
      integrationId,
    });

    console.log('osadminClient: ', osadminClient);

    const client = await this.getClientUseCase.execute({
      osadminId: osadminClient.id,
    });

    console.log('Client: ', JSON.stringify(client, null, 2));

    // Extraer la API key específica para Cloudbeds
    const apiKeyParts = client.integrationApiKey.split('cloudbeds_');
    const cloudbedsApiKey = apiKeyParts[1];

    const osaccessApikey = '1234'; // 👈 Este apikey habría que sacarlo bien de tu configuración OSAccess si tienes.

    // Obtenemos la reserva desde Cloudbeds
    const reservation = await this.getReservationUseCase.execute({
      apiKey: cloudbedsApiKey,
      reservationId: reservationID,
      propertyId: propertyID,
    });

    console.log('Reservation: ', JSON.stringify(reservation, null, 2));

    // Solicitamos la lectura de tarjeta
    const requestId = `card_read_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    let cardData: string | null = null;

    try {
      cardData = await new Promise<string>((resolve, reject) => {
        const listener = (data: string) => {
          resolve(data);
          this.websocketsGateway.removeCardReadListener(requestId, listener);
        };

        this.websocketsGateway.addCardReadListener(requestId, listener);

        setTimeout(() => {
          reject(new Error('Tiempo de espera agotado para la lectura de tarjeta'));
          this.websocketsGateway.removeCardReadListener(requestId, listener);
        }, 60000);

        this.websocketsGateway.requestCardRead(requestId);
      });

      console.log('✅ TARJETA LEÍDA CORRECTAMENTE:', cardData);
    } catch (error) {
      console.error('❌ ERROR EN LA LECTURA DE TARJETA:', error.message);
    }

    // Preparar los datos para acceso SFC
    const fechaEntrada = postCloudbedsWebhookDto.reservation.startDate
      ? new Date(postCloudbedsWebhookDto.reservation.startDate + 'T00:00:00.007Z').toISOString()
      : null;

    const fechaSalida = postCloudbedsWebhookDto.reservation.endDate
      ? new Date(postCloudbedsWebhookDto.reservation.endDate + 'T00:00:00.007Z').toISOString()
      : null;

    const habitacionesIds = [8]; // <-- Aquí deberías mapear el `roomID` real de la reserva a un ID interno de tu sistema.

    if (cardData) {
      try {
        if (!fechaEntrada || !fechaSalida) {
          throw new BadRequestException('Las fechas de entrada y salida son obligatorias');
        }

        const sfcAccessDto: any = {
          instance: 'danielb5',
          apikey: osaccessApikey,
          uid: cardData,
          fechaEntrada,
          fechaSalida,
          invalidar: false,
          habitacionesIds: habitacionesIds,
          areasComunesIds: [],
          ascensoresInfo: [],
          accesoPisosAscensor: [],
        };

        console.log('=================================================');
        console.log('🔐 GENERANDO ACCESO SFC CON LOS SIGUIENTES DATOS:');
        console.log(JSON.stringify(sfcAccessDto, null, 2));
        console.log('=================================================');

        // Aquí iría la lógica para enviar `sfcAccessDto` al servicio SFC
        // const sfcAccessResult = await this.someSfcAccessService.createAccess(sfcAccessDto);

        // Simulación resultado éxito:
        // return {
        //   ...reservation,
        //   cardReadRequestId: requestId,
        //   lastReceivedUid: cardData,
        //   sfcAccessResult,
        //   message: 'Se ha generado el acceso SFC correctamente.',
        // };

      } catch (error) {
        console.error('Error al generar acceso SFC:', error);
        return {
          ...reservation,
          cardReadRequestId: requestId,
          lastReceivedUid: cardData,
          error: error.message,
          message: 'Error al generar el acceso SFC.',
        };
      }
    }

    return {
      ...reservation,
      cardReadRequestId: requestId,
      lastReceivedUid: cardData || null,
      message: 'Se ha solicitado la lectura de una tarjeta. Verifica el último UID recibido.',
    };
  }
}
