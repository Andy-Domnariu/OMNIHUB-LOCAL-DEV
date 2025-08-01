import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { GetOSAccessReservaDto } from './get-osaccess-reserva.dto';
import { OSACCESS_SERVICE_URL } from 'src/config';
import axios from 'axios';

@Injectable()
export class GetOSAccessReservaUseCase {
  constructor() {}

  async execute(getOSAccessReservaDto: GetOSAccessReservaDto) {
    try {
      const { instance, apikey, id } = getOSAccessReservaDto;

      if (!instance) {
        throw new Error('The instance is required.');
      }

      if (!apikey) {
        throw new Error('The apikey is required.');
      }

      /* if (!id) {
      throw new Error('Id is required');
        } */

      // Build filter.
      const filter = encodeURIComponent(
        JSON.stringify({
          where: {
            ...(id && { id }),
            activo: true,
          },
          include: [
            {
              relation: 'tarjetasHuesped',
              scope: {
                where: {
                  activo: true,
                },
              },
            },
          ],
        }),
      );

      const url = `${OSACCESS_SERVICE_URL}/api/Reservas?&filter=${filter}&page=1&start=0&limit=50`;

      const headers = {
        instance: instance,
        apikey: apikey,
      };

      const response = await axios.get(url, {
        headers,
      });

      if (id) {
        if (response.data.length === 0) {
          throw new NotFoundException('Reservation not found.');
        }
        return response.data[0];
      }

      return response.data;
    } catch (error) {
      if (error.response) {
        if (error.response.status === 401) {
          throw new UnauthorizedException('Invalid apikey.');
        }

        if (error.response.status === 500) {
          console.log(error.response.data);
          throw new InternalServerErrorException(
            'Error getting the reservation.',
          );
        }

        throw new NotFoundException('Reservation not found.');
      }
      throw error;
    }
  }
}
