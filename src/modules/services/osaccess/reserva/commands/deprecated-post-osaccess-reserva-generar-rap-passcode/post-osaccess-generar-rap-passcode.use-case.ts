import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import axios from 'axios';
import { PostOSAccessGenerateRapPasscodeDto } from './post-osaccess-generar-rap-passcode.dto';
import { OSACCESS_SERVICE_URL } from 'src/config';

@Injectable()
export class PostOSAccessGenerateRapPasscodeUseCase {
  constructor() {}

  async execute(
    postOSAccessGenerateRapPasscodeDto: PostOSAccessGenerateRapPasscodeDto,
  ): Promise<any> {
    try {
      const {
        instance,
        apikey,
        email,
        plantillaId,
        fechaEntrada,
        fechaSalida,
        invalidar,
        telefono,
        habitacionesIds,
        areasComunesIds,
        ascensoresInfo,
        accesoPisosAscensor,
      } = postOSAccessGenerateRapPasscodeDto;

      // Validate required fields
      if (
        !instance ||
        !email ||
        !plantillaId ||
        !fechaEntrada ||
        !fechaSalida ||
        !habitacionesIds
      ) {
        throw new BadRequestException(
          'Missing required fields: instance, apikey, email, plantillaId, fechaEntrada, fechaSalida, habitacionesIds',
        );
      }

      if (!apikey) {
        throw new BadRequestException('Missing auth method.');
      }

      // Build the target URL
      const url = `${OSACCESS_SERVICE_URL}/api/Reservas/generarRapPasscode`;

      // Build the request payload
      const body = {
        email,
        plantillaId,
        invalidar: invalidar ?? false,
        telefono: telefono ?? '',
        fechaEntrada,
        fechaSalida,
        habitacionesIds,
        areasComunesIds: areasComunesIds ?? [],
        ascensoresInfo: ascensoresInfo ?? [],
        accesoPisosAscensor: accesoPisosAscensor ?? [],
      };

      // Set request headers
      const headers = {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Origin: 'http://192.168.77.132:1841',
        Referer: 'http://192.168.77.132:1841/',
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
        'X-Requested-With': 'XMLHttpRequest',
        'X-OSAccessweb-version': '11.1.0',
        instance: instance,
        apikey: apikey,
      };

      // Make the HTTP POST request
      const response = await axios.post(url, body, { headers });

      // Return the response data
      return response.data;
    } catch (error) {
      console.log(error);
      if (error.response) {
        if (error.response.status === 401) {
          throw new UnauthorizedException(
            'Unauthorized: Invalid access token.',
          );
        }
        if (error.response.status === 400) {
          throw new BadRequestException(
            error.response.data?.message || 'Bad request to external service.',
          );
        }

        if (error.response.status === 500) {
          console.log(error.response.data);
          throw new InternalServerErrorException(
            'Error al generar el código de acceso.',
          );
        }

        throw new Error(
          `External service error: ${error.response.data?.message || error.message}`,
        );
      }
      throw error;
    }
  }
}
