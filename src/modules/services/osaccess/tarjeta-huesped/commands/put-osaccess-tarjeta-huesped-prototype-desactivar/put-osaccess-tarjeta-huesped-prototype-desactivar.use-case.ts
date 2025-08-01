import {
  Injectable,
  UnauthorizedException,
  InternalServerErrorException,
} from '@nestjs/common';
import axios from 'axios';
import { OSACCESS_SERVICE_URL } from 'src/config';
import { PutOSAccessTarjetaHuespedPrototypeDesactivarDto } from './put-osaccess-tarjeta-huesped-prototype-desactivar.dto';

@Injectable()
export class PutOSAccessTarjetaHuespedPrototypeDesactivarUseCase {
  constructor() {}

  async execute(
    putOSAccessTarjetaHuespedPrototypeDesactivarDto: PutOSAccessTarjetaHuespedPrototypeDesactivarDto,
  ) {
    try {
      const { instance, apikey, id } =
        putOSAccessTarjetaHuespedPrototypeDesactivarDto;

      const url = `${OSACCESS_SERVICE_URL}/api/TarjetasHuesped/${id}/desactivar`;

      const headers = {
        'Content-Type': 'application/json',
        instance: instance,
        apikey: apikey,
      };

      console.log('PUT', url);
      console.log('Headers:', headers);

      const response = await axios.put(
        url,
        {}, // Empty body
        {
          headers,
        },
      );

      if (response.status === 200) {
        return {
          message: 'Guest card deactivated correctly.',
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
            'Error deactivating the guest card.',
          );
        }
      }
      throw error;
    }
  }
}
