
import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { CloudbedsConfigService } from './cloudbeds-config.service';
import { GetOSAccessHabitacionUseCase } from '../../services/osaccess/habitacion/queries/get-osaccess-habitacion/get-osaccess-habitacion.use-case';
import { GetAvailabilityDto } from '../availability/queries/get-availability.dto';

@Injectable()
export class CloudbedsAvailabilityService {
   constructor(
      private readonly configService: CloudbedsConfigService,
      private readonly getRoomsUseCase: GetOSAccessHabitacionUseCase,
   ) { }

   async getAvailability(dto: GetAvailabilityDto): Promise<any> {
      const { apiKey, propertyId, startDate, endDate } = dto;

      // 1) Validación apiKey + propertyId
      if (!apiKey || !propertyId) {
         throw new HttpException(
            { error: 'missing_api_key_or_property_id', message: 'apiKey o propertyId faltan' },
            HttpStatus.BAD_REQUEST,
         );
      }
      if (!this.configService.validateApiKey(apiKey)) {
         throw new HttpException(
            { error: 'invalid_api_key', message: 'API key inválida' },
            HttpStatus.UNAUTHORIZED,
         );
      }

      // 2) Obtener habitaciones de OSAccess
      const osDto = {
         instance: process.env.OSACCESS_INSTANCE as string,
         apikey: process.env.OSACCESS_API_KEY as string,
      };

      let rooms: any[];
      try {
         rooms = await this.getRoomsUseCase.execute(osDto);
      } catch (err) {
         console.error('🔥 ERROR al obtener habitaciones desde OSAccess:', {
            message: err.message,
            stack: err.stack,
            osDto,
         });

         throw new HttpException(
            { error: 'osaccess_error', message: 'Error fetching rooms' },
            HttpStatus.INTERNAL_SERVER_ERROR,
         );
      }

      // 3) Calcular disponibilidad (sin reservas activas)
      const availability = rooms.map(room => ({
         room_id: room.id,
         codigo_interface: room.codigoInterface,
         available: Array.isArray(room.reservas) && room.reservas.length === 0,
      }));

      // 4) Devolver en snake_case
      return { data: availability };
   }
}
