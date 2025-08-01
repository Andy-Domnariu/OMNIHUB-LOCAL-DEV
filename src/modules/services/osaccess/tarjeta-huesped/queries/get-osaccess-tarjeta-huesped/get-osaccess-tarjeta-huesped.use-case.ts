import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  InternalServerErrorException,
} from '@nestjs/common';
import axios from 'axios';
import { GetOSAccessTarjetaHuespedDto } from './get-osaccess-tarjeta-huesped.dto';
import { OSACCESS_SERVICE_URL } from 'src/config';

@Injectable()
export class GetOSAccessTarjetaHuespedUseCase {
  constructor() {}

  async execute(getOSAccessTarjetaHuespedDto: GetOSAccessTarjetaHuespedDto) {
    try {
      const { instance, apikey, id } = getOSAccessTarjetaHuespedDto;

      if (!instance) {
        throw new Error('The instance is required.');
      }

      if (!apikey) {
        throw new Error('The apikey is required.');
      }

      /* if (!id) {
      throw new Error('Id is required');
        } */

      const filter = encodeURIComponent(
        JSON.stringify({
          where: {
            ...(id && { id }),
            activo: true,
          },
          include: ['reserva'],
        }),
      );

      const url = `${OSACCESS_SERVICE_URL}/api/TarjetasHuesped?&filter=${filter}&page=1&start=0&limit=50`;

      const headers = {
        instance: instance,
        apikey: apikey,
      };

      const response = await axios.get(url, { headers });

      if (id) {
        if (response.data.length === 0) {
          throw new NotFoundException('Guest card not found.');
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
            'Error getting the guest card.',
          );
        }

        throw new NotFoundException('Guest card not found.');
      }
      throw error;
    }
  }
}
