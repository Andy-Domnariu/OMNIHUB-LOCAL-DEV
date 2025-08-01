import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import axios from 'axios';
import { PutOSAccessReservasOnlineCancelDto } from './put-osaccess-reservas-online-cancel.dto';
import { OSACCESS_SERVICE_URL } from 'src/config';

@Injectable()
export class PutOSAccessReservasOnlineCancelUseCase {
  constructor() {}

  async execute(
    putOSAccessReservasOnlineCancelDto: PutOSAccessReservasOnlineCancelDto,
  ): Promise<any> {
    try {
      const { instance, apikey, accessToken, reservationId } =
        putOSAccessReservasOnlineCancelDto;

      // Validate required fields.
      if (!instance) {
        throw new BadRequestException('Missing required fields: instance');
      }

      if (!accessToken && !apikey) {
        throw new BadRequestException('Missing auth method.');
      }

      // Build the target URL.
      const url = `${OSACCESS_SERVICE_URL}/api/Reservas/${reservationId}/OnlineCancel`;

      // Build the request payload.
      const body = {};

      // Set request headers.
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
        authorization: accessToken,
      };

      // Make the HTTP PUT request.
      const response = await axios.put(url, body, { headers });

      // Return the response data.
      return response.data; // If return [] is success.
    } catch (error) {
      //console.log(error);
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
        if (error.response.status === 422) {
          throw new BadRequestException(
            error.response.data?.message || 'Reservation already deleted.',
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
