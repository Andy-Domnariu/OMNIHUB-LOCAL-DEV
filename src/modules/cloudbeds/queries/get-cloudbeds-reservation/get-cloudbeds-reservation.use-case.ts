import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { GetCloudbedsReservationDto } from './get-cloudbeds-reservation.dto';
import axios from 'axios';
import { CLOUDBEDS_SERVICE_URL } from 'src/config';

@Injectable()
export class GetCloudbedsReservationUseCase {
   async execute(dto: GetCloudbedsReservationDto): Promise<any> {
      const { reservationId, cloudbedsToken } = dto;

      if (!reservationId) {
         throw new BadRequestException('Missing reservationId');
      }

      if (!cloudbedsToken) {
         throw new UnauthorizedException('Missing OAuth token');
      }

      const url = `${CLOUDBEDS_SERVICE_URL}/getReservation?reservationID=${reservationId}`;
      const headers = {
         Authorization: `Bearer ${cloudbedsToken}`,
         'Content-Type': 'application/json',
      };

      try {
         const result = await axios.get(url, { headers });
         return result.data;
      } catch (error) {
         const message = error.response?.data?.message || 'Cloudbeds request failed';
         throw new UnauthorizedException(`Error fetching reservation: ${message}`);
      }
   }
}
