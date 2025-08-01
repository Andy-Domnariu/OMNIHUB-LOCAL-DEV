import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { PostOSAccessReservaPrototypeGenerarRapPasscodeDto } from './post-osaccess-reserva-prototype-generar-rap-passcode.dto';
import { OSACCESS_SERVICE_URL } from 'src/config';
import axios from 'axios';

@Injectable()
export class PostOSAccessReservaPrototypeGenerarRapPasscodeUseCase {
  constructor() {}

  async execute(
    postOSAccessReservaPrototypeGenerarRapPasscodeDto: PostOSAccessReservaPrototypeGenerarRapPasscodeDto,
  ) {
    try {
      const { instance, apikey, reservaId, email, plantillaId } =
        postOSAccessReservaPrototypeGenerarRapPasscodeDto;

      if (!instance) {
        throw new BadRequestException('The instance is required.');
      }

      if (!apikey) {
        throw new BadRequestException('The apikey is required.');
      }

      if (!reservaId) {
        throw new BadRequestException('The reservationId is required.');
      }

      if (email) {
        if (!plantillaId) {
          throw new BadRequestException('The plantillaId is required.');
        }
      }

      const url = `${OSACCESS_SERVICE_URL}/api/Reservas/${reservaId}/generarRapPasscode`;

      const headers = {
        'Content-Type': 'application/json',
        instance,
        apikey,
      };

      const response = await axios.post(
        url,
        {
          huespedId: 0,
          email: email,
          plantillaId: plantillaId,
          invalidar: false,
        },
        { headers },
      );

      return response.data;
    } catch (error) {
      if (error.response) {
        if (error.response.status === 401) {
          throw new UnauthorizedException('Invalid apikey.');
        }
      }

      if (error.response.status === 500) {
        throw new InternalServerErrorException(
          'Error generating the RAP Passcode.',
        );
      }

      throw error;
    }
  }
}
