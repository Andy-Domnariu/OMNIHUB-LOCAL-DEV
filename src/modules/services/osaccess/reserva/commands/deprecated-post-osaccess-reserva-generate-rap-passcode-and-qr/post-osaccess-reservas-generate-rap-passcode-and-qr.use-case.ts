import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import axios from 'axios';
import { PostOSAccessReservasGenerateRapPasscodeAndQRDto } from './post-osaccess-reservas-generate-rap-passcode-and-qr.dto';
import { OSACCESS_SERVICE_URL } from 'src/config';

@Injectable()
export class PostOSAccessReservasGenerateRapPasscodeAndQRUseCase {
  constructor() {}

  async execute(
    postOSAccessReservasGenerateRapPasscodeAndQRDto: PostOSAccessReservasGenerateRapPasscodeAndQRDto,
  ): Promise<any> {
    try {
      const {
        instance,
        apikey,
        accessToken,
        bookId, // Si no se pasa, se crea reserva nueva.
        roomNo,
        dateTimeCheckin,
        dateTimeCheckout,
        dateTimeValidityQR = dateTimeCheckout,
        additionalRoomNo1 = '',
        additionalRoomNo2 = '',
        commonAreasAndLifts = 'DEFAULT',
        invalidatePreviousPassCodes = false,
        passCode = true,
        qr = false,
        sendEmail = false,
        templateId = 0,
        email = '',
      } = postOSAccessReservasGenerateRapPasscodeAndQRDto;

      // Validate required fields.
      if (!instance) {
        throw new BadRequestException('Missing required fields: instance');
      }

      if (!accessToken && !apikey) {
        throw new BadRequestException('Missing auth method.');
      }

      // Build the target URL.
      const url = `${OSACCESS_SERVICE_URL}/api/Reservas/generatePasscodeAndQR`;

      // Build the request payload.
      const body = {
        bookId,
        roomNo,
        dateTimeCheckin,
        dateTimeCheckout,
        dateTimeValidityQR,
        additionalRoomNo1,
        additionalRoomNo2,
        commonAreasAndLifts,
        invalidatePreviousPassCodes,
        passCode,
        qr,
        sendEmail,
        templateId,
        email,
      };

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

      // Make the HTTP POST request.
      const response = await axios.post(url, body, { headers });

      // Return the response data.
      return response.data;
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

        if (error.response.status === 500) {
          console.log(error.response.data);
          throw new InternalServerErrorException(
            'Error al generar el código de acceso y el QR.',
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
