import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { GetOSAccessReservaUseCase } from '../../services/osaccess/reserva/queries/get-reserva/get-osaccess-reserva.use-case';
import { PostOSAccessReservaUseCase } from '../../services/osaccess/reserva/commands/post-osaccess-reserva/post-osaccess-reserva.use-case';
import { CloudbedsConfigService } from './cloudbeds-config.service';
import { GetReservationDto } from '../reservation/queries/get-reservation/get-reservation.dto';
import { PostReservationDto } from '../reservation/commands/post-cloudbeds-reservation/post-reservation.dto';


@Injectable()
export class CloudbedsReservationService {
   constructor(
      private readonly configService: CloudbedsConfigService,
      private readonly getOSAccessReservaUseCase: GetOSAccessReservaUseCase,
      private readonly postOSAccessReservaUseCase: PostOSAccessReservaUseCase,
   ) { }

   async getReservation(getReservationDto: GetReservationDto): Promise<any> {
   }

   async createReservation(dto: PostReservationDto): Promise<any> {
      const {
         apiKey,
         propertyId,
         arrivalDate,
         departureDate,
         habitacionesIds,
         areasComunesIds = [],
      } = dto;

      // 1) Validación de campos mínimos
      if (!apiKey || !propertyId) {
         throw new HttpException(
            {
               error: 'missing_api_key_or_property_id',
               message: 'apiKey o propertyId faltan',
            },
            HttpStatus.BAD_REQUEST,
         );
      }

      // 2) Validar apiKey con CloudbedsConfigService
      if (!this.configService.validateApiKey(apiKey)) {
         throw new HttpException(
            { error: 'invalid_api_key', message: 'API key inválida' },
            HttpStatus.UNAUTHORIZED,
         );
      }

      // 3) Construir el DTO que pide OSAccess:
      //    - instance y apikey vienen de tus .env (no del cliente Cloudbeds)
      //    - fechas y arrays vienen de Cloudbeds
      const osDto = {
         instance: process.env.OSACCESS_INSTANCE as string,
         apikey: process.env.OSACCESS_API_KEY as string,
         fechaEntrada: arrivalDate,
         fechaSalida: departureDate,
         habitacionesIds,
         areasComunesIds,
      };

      let osResponse: any;
      try {
         // 4) Llamada al UseCase de OSAccess que ya existe
         osResponse = await this.postOSAccessReservaUseCase.execute(osDto);
      } catch (err: any) {
         // 5) Mapeo de errores de OSAccess a HTTP apropiados
         if (err.status === HttpStatus.UNAUTHORIZED) {
            throw new HttpException(
               { error: 'osaccess_unauthorized', message: err.message },
               HttpStatus.UNAUTHORIZED,
            );
         }
         if (err.status === HttpStatus.CONFLICT) {
            throw new HttpException(
               {
                  error: 'osaccess_conflict',
                  message: 'Ya existe una reserva activa en esas habitaciones',
               },
               HttpStatus.CONFLICT,
            );
         }
         if (err.status === HttpStatus.INTERNAL_SERVER_ERROR) {
            throw new HttpException(
               { error: 'osaccess_error', message: 'Error interno al crear reserva' },
               HttpStatus.INTERNAL_SERVER_ERROR,
            );
         }
         // Si es otro tipo de error, lo propagamos
         throw err;
      }

      // 6) Mapear la respuesta (camelCase) a snake_case para Cloudbeds
      const payload = {
         reservation_id: osResponse.id,
         status: osResponse.status,
         arrival_date: osResponse.fechaEntrada,   // Revisa que osResponse tenga este campo
         departure_date: osResponse.fechaSalida,  // Igual aquí
         rooms: osResponse.habitacionesIds,       // Ejemplo de cómo Cloudbeds espera un array
         // ... añade campos extra que Cloudbeds documente
      };

      return { data: payload };
   }
}
