import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import axios from 'axios';
import { GetOSAccessHabitacionDto } from './get-osaccess-habitacion.dto';
import { OSACCESS_SERVICE_URL } from 'src/config';

@Injectable()
export class GetOSAccessHabitacionUseCase {
  constructor() {}

  async execute(
    getOSAccessHabitacionDto: GetOSAccessHabitacionDto,
  ): Promise<any> {
    try {
      // Destructure Dto.
      const { instance, codigoInterface, apikey, id } =
        getOSAccessHabitacionDto;

      // Validate required fields.
      if (!instance) {
        throw new Error('The instance is required.');
      }

      if (!apikey) {
        throw new Error('The apikey is required.');
      }

      /* if (!codigoInterface && !id) {
        throw new Error('The codigoInterface or id is required.');
      } */

      // Build filter.
      const filter = encodeURIComponent(
        JSON.stringify({
          where: {
            ...(id && { id }),
            ...(codigoInterface && { codigoInterface }),
          },
          include: [
            'zona',
            'piso',
            {
              relation: 'dispositivos',
              scope: {
                where: {
                  activo: true,
                },
              },
            },
            {
              relation: 'areasComunes',
              scope: {
                where: {
                  activo: true,
                },
              },
            },
            {
              relation: 'reservas',
              scope: {
                where: {
                  activo: true,
                },
              },
            },
          ],
        }),
      );

      // Construct the full request URL.
      const url = `${OSACCESS_SERVICE_URL}/api/Habitaciones?&filter=${filter}&page=1&start=0&limit=50`;

      // Configure headers.
      const headers = {
        instance: instance,
        apikey: apikey,
      };

      // Make the GET request.
      const response = await axios.get(url, {
        headers,
      });

      if (id || codigoInterface) {
        if (response.data.length === 0) {
          throw new NotFoundException('Room not found.');
        }
        return response.data[0];
      }

      // Return only the first one.
      return response.data;
    } catch (error) {
      if (error.response) {
        if (error.response.status === 401) {
          throw new UnauthorizedException('Invalid apikey.');
        }

        if (error.response.status === 500) {
          console.log(error.response.data);
          throw new InternalServerErrorException('Error getting the room.');
        }

        // Enrealidad entra aquí si no hay habitaciones.
        throw new NotFoundException('Room not found.');
      }
      throw error;
    }
  }
}
