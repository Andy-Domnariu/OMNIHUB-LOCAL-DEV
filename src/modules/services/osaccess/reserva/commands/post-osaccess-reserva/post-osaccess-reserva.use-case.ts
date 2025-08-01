import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { PostOSAccessReservaDto } from './post-osaccess-reserva.dto';
import { OSACCESS_SERVICE_URL } from 'src/config';
import axios from 'axios';

@Injectable()
export class PostOSAccessReservaUseCase {
  constructor() {}

  async execute(postOSAccessReservaDto: PostOSAccessReservaDto) {
    try {
      const {
        instance,
        apikey,
        fechaEntrada,
        fechaSalida,
        habitacionesIds,
        areasComunesIds,
      } = postOSAccessReservaDto;

      if (!instance) {
        throw new BadRequestException('The instance is required.');
      }

      if (!apikey) {
        throw new BadRequestException('The apikey is required.');
      }

      if (!fechaEntrada || !fechaSalida) {
        throw new BadRequestException('The entry and exit dates are required.');
      }

      if (!habitacionesIds || !areasComunesIds) {
        throw new BadRequestException(
          'The rooms and common areas are required.',
        );
      }

      const url = `${OSACCESS_SERVICE_URL}/api/Reservas`;

      const headers = {
        'Content-Type': 'application/json',
        instance: instance,
        apikey: apikey,
      };

      console.log('Headers:', headers);

      const response = await axios.post(
        url,
        {
          fechaEntrada,
          fechaSalida,
          segundoRele: false,
          pinAccesso: '',
          sinlimite: false,
          activo: true,
          notas: '',
          pinAcceso: '',
          reservaGrupal: false,
          taquillaLibre: false,
          habitacionesIds,
          areasComunesIds,
          ascensoresInfo: [],
          accesoPisosAscensor: [],
          taquillasIds: [],
          huespedesInfo: [],
          usuarioId: 0,
          fastCheckin: true,
          camaId: null,
        },
        {
          headers,
        },
      );

      return response.data;
    } catch (error) {
      if (error.response) {
        if (error.response.status === 401) {
          throw new UnauthorizedException('Invalid apikey.');
        }
      }

      if (error.response.status === 422) {
        throw new ConflictException(
          'An active reservation already exists with these rooms.',
        );
      }

      if (error.response.status === 500) {
        throw new InternalServerErrorException(
          'Error creating the reservation.',
        );
      }

      throw error;
    }
  }
}
