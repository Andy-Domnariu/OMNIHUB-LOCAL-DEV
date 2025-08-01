import {
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { PutOSAccessReservaPrototypeDesactivarDto } from './put-osaccess-reserva-prototype-desactivar.dto';
import axios from 'axios';
import { OSACCESS_SERVICE_URL } from 'src/config';

@Injectable()
export class PutOSAccessReservaPrototypeDesactivarUseCase {
  constructor() {}

  async execute(
    putOSAccessReservaPrototypeDesactivarDto: PutOSAccessReservaPrototypeDesactivarDto,
  ) {
    try {
      const { instance, apikey, id } = putOSAccessReservaPrototypeDesactivarDto;

      const url = `${OSACCESS_SERVICE_URL}/api/Reservas/${id}/desactivar`;

      const headers = {
        'Content-Type': 'application/json',
        instance: instance,
        apikey: apikey,
      };

      const response = await axios.put(
        url,
        {}, // Body is empty.
        {
          headers,
        },
      );

      if (response.status === 204) {
        return {
          message: 'Reservation desactivated correctly.',
        };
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
            'Error desactivating the reservation.',
          );
        }
      }
      throw error;
    }
  }
}
