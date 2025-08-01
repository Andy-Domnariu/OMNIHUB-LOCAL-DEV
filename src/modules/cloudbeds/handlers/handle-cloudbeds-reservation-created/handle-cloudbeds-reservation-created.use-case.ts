import {
   BadRequestException,
   Injectable,
   Logger,
   NotFoundException
} from '@nestjs/common';
import { GetCloudbedsReservationUseCase } from '../../queries/get-cloudbeds-reservation/get-cloudbeds-reservation.use-case';
import { GetCloudbedsClientUseCase } from 'src/modules/core/cloudbeds-client/queries/get-cloudbeds-client/get-cloudbeds-client.use-case';
import { GetOSAccessHabitacionUseCase } from 'src/modules/services/osaccess/habitacion/queries/get-osaccess-habitacion/get-osaccess-habitacion.use-case';
import { PutOSAccessReservaPrototypeDesactivarUseCase } from 'src/modules/services/osaccess/reserva/commands/put-osaccess-reserva-prototype-desactivar/put-osaccess-reserva-prototype-desactivar.use-case';
import { PostOSAccessReservaUseCase } from 'src/modules/services/osaccess/reserva/commands/post-osaccess-reserva/post-osaccess-reserva.use-case';
import { PostReservationUseCase } from 'src/modules/core/reservation/commands/post-reservation/post-reservation.use-case';
import { PostOSAccessReservaPrototypeGenerarRapPasscodeUseCase } from 'src/modules/services/osaccess/reserva/commands/post-osaccess-reserva-prototype-generar-rap-passcode/post-osaccess-reserva-prototype-generar-rap-passcode.use-case';
import { WebsocketsGateway } from 'src/modules/websockets/websockets.gateway';
import { generateGuestCardString } from 'src/lib/utils/guest-card-encoder/guest-card-encoder';
import { PutOSAccessReservaMarcarGrabadaUseCase } from 'src/modules/services/osaccess/marcar-grabada/commands/put-osaccess-reserva-marcar-grabada/put-osaccess-reserva-marcar-grabada.use-case';
import { PostOSAccessParametrosTarjetaUpkeyUseCase } from 'src/modules/services/osaccess/tarjeta-huesped/commands/post-osaccess-parametros-tarjeta-upkey/post-osaccess-parametros-tarjeta-upkey.use-case';

@Injectable()
export class HandleCloudbedsReservationCreatedUseCase {
   private readonly logger = new Logger(HandleCloudbedsReservationCreatedUseCase.name);

   constructor(
      private readonly getCloudbedsReservationUseCase: GetCloudbedsReservationUseCase,
      private readonly getCloudbedsClientUseCase: GetCloudbedsClientUseCase,
      private readonly getOsaccessHabitacionUseCase: GetOSAccessHabitacionUseCase,
      private readonly putOSAccessReservaPrototypeDesactivarUseCase: PutOSAccessReservaPrototypeDesactivarUseCase,
      private readonly postOSAccessReservaUseCase: PostOSAccessReservaUseCase,
      private readonly postReservationUseCase: PostReservationUseCase,
      private readonly postOSAccessReservaPrototypeGenerarRapPasscodeUseCase: PostOSAccessReservaPrototypeGenerarRapPasscodeUseCase,
      private readonly postOSAccessParametrosTarjetaUpkeyUseCase: PostOSAccessParametrosTarjetaUpkeyUseCase,
      private readonly websocketsGateway: WebsocketsGateway,
      private readonly putOSAccessReservaMarcarGrabadaUseCase: PutOSAccessReservaMarcarGrabadaUseCase,

   ) { }

   async execute(payload: any) {
      const { reservationID, propertyID } = payload;

      // Paso 1: Validar entrada
      if (!reservationID || !propertyID) {
         this.logger.warn('Webhook received without reservationID or propertyID');
         throw new BadRequestException('Missing reservationID or propertyID');
      }

      this.logger.debug(`Webhook received for reservation ${reservationID}, property ${propertyID}`);

      // Paso 2: Obtener cliente desde OmniHub (CloudbedsClient)
      const cloudbedsClient = await this.getCloudbedsClientUseCase.execute({
         cloudbedsPropertyId: propertyID.toString(),
      });

      // Paso 3: Obtener datos completos de la reserva desde Cloudbeds
      const reservationData = await this.getCloudbedsReservationUseCase.execute({
         reservationId: reservationID,
         cloudbedsToken: cloudbedsClient.cloudbedsToken,
      });

      // Paso 4: Extraer roomID desde Cloudbeds
      const roomId = reservationData?.data?.assigned?.[0]?.roomID;
      if (!roomId) {
         throw new BadRequestException('Missing roomID in reservation');
      }

      // Paso 5: Obtener habitación desde OSAccess por roomID (mapeado por codigoInterface)
      const osaccessRoom = await this.getOsaccessHabitacionUseCase.execute({
         codigoInterface: roomId,
         apikey: cloudbedsClient.osaccessApiKey,
         instance: cloudbedsClient.osaccessSubdomain,
      });

      const idHabitacion = osaccessRoom.idhabitacion;

      // Paso 6: Desactivar reservas existentes en esa habitación (si las hay)
      const reservas = osaccessRoom.reservas || [];
      for (const reserva of reservas) {
         await this.putOSAccessReservaPrototypeDesactivarUseCase.execute({
            id: reserva.id,
            apikey: cloudbedsClient.osaccessApiKey,
            instance: cloudbedsClient.osaccessSubdomain,
         });
      }

      // Paso 7: Crear nueva reserva en OSAccess
      const nuevaReserva = await this.postOSAccessReservaUseCase.execute({
         instance: cloudbedsClient.osaccessSubdomain,
         apikey: cloudbedsClient.osaccessApiKey,
         fechaEntrada: reservationData?.data?.startDate,
         fechaSalida: reservationData?.data?.endDate,
         habitacionesIds: [idHabitacion],
         areasComunesIds: [], // TODO: completar cuando esté configurado
      });

      // Paso 8: Generar passcode RAP para la reserva recién creada
      const rapPasscodeResponse = await this.postOSAccessReservaPrototypeGenerarRapPasscodeUseCase.execute({
         instance: cloudbedsClient.osaccessSubdomain,
         apikey: cloudbedsClient.osaccessApiKey,
         reservaId: nuevaReserva.id,
      });

      this.logger.log(`✅ RAP Passcode generado correctamente: ${JSON.stringify(rapPasscodeResponse)}`);

      // Paso 9: Obtener parámetros reales de grabado desde OSAccess
      const parametrosTarjeta = await this.postOSAccessParametrosTarjetaUpkeyUseCase.execute({
         uid: rapPasscodeResponse.passcode,
         instance: cloudbedsClient.osaccessSubdomain,
         apikey: cloudbedsClient.osaccessApiKey,
         skipWarning: true,
         invalidar: false,
      });
      this.logger.log(`✅ Parámetros Tarjeta obtenidos: ${JSON.stringify(parametrosTarjeta)}`);

      // Paso 10: (Opcional) generar cadena tipo GHHU para compatibilidad
      const guestCardString = generateGuestCardString(
         {
            startDate: reservationData?.data?.startDate,
            endDate: reservationData?.data?.endDate,
         },
         {
            codigo: osaccessRoom.codigo,
         },
         rapPasscodeResponse.passcode,
         cloudbedsClient.osaccessSubdomain,
      );

      // Paso 11: Guardar en WebSocket los datos para marcar como grabada
      // TODO: IMPLEMENTAR - registerPendingMark no existe en WebSocketsGateway actual
      // this.websocketsGateway.registerPendingMark(
      //    rapPasscodeResponse.passcode,
      //    cloudbedsClient.osaccessSubdomain,
      //    cloudbedsClient.osaccessApiKey,
      // );
      this.logger.warn(`🔧 TODO: Implementar registerPendingMark para passcode ${rapPasscodeResponse.passcode}`);

      // Paso 12: Enviar por WebSocket al grabador Python
      // TODO: IMPLEMENTAR - emitEncodeCardRequest no existe en WebSocketsGateway actual
      const cardEncodeData = {
         id: reservationID,
         guestCardString,
         upkeyData: parametrosTarjeta.lists,
         uid: rapPasscodeResponse.passcode,
      };
      
      // ALTERNATIVA TEMPORAL: usar método existente para enviar UID
      this.websocketsGateway.sendCardUid(rapPasscodeResponse.passcode);
      this.logger.log(`🛰️  UID enviado por WebSocket: ${rapPasscodeResponse.passcode}`);
      this.logger.warn(`🔧 TODO: Implementar emitEncodeCardRequest para datos completos: ${JSON.stringify(cardEncodeData)}`);


      this.logger.log(`🛰️ UID enviado por WebSocket (TODO: implementar grabación completa)`);

      // Paso 13: Marcar como grabada en OSAccess (requiere solo el UID)   
      await this.putOSAccessReservaMarcarGrabadaUseCase.execute({
         uid: Number(rapPasscodeResponse.passcode),
         instance: cloudbedsClient.osaccessSubdomain,
         apikey: cloudbedsClient.osaccessApiKey,
      });

      this.logger.log('✅ Tarjeta marcada como grabada en OSAccess');
   }
}
