import {
    Injectable,
    NotFoundException,
    UnauthorizedException,
    HttpException,
    HttpStatus,
} from '@nestjs/common';
import axios from 'axios';
import { GetReservationDto } from './get-reservation.dto';
import { ReservationResponseDto } from './get-reservation-response.dto';
import { CLOUDBEDS_SERVICE_URL } from 'src/config';

@Injectable()
export class GetReservationUseCase {
    constructor() { }

    async execute(getReservationDto: GetReservationDto): Promise<ReservationResponseDto> {
        const { apiKey, reservationId, propertyId } = getReservationDto;

        if (!apiKey || !reservationId || !propertyId) {
            throw new HttpException('Missing required fields', HttpStatus.BAD_REQUEST);
        }

        const url = `${CLOUDBEDS_SERVICE_URL}/getReservations`;

        const params = {
            propertyID: propertyId,
            reservationID: reservationId,
        };

        const headers = {
            Accept: '*/*',
            'Accept-Language': 'es-ES,es;q=0.9',
            Authorization: `Bearer ${apiKey}`,
            Connection: 'keep-alive',
            Origin: 'http://192.168.77.131:1841',
            Referer: 'http://192.168.77.131:1841/',
            'User-Agent':
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
            'X-OSAccessweb-version': '11.1.0',
            'X-Requested-With': 'XMLHttpRequest',
        };

        try {
            const response = await axios.get(url, { headers, params, timeout: 10000 });

            if (!response.data || response.data.success === false) {
                throw new NotFoundException('Reservation not found.');
            }

            if (!response.data.data || response.data.data.length === 0) {
                throw new NotFoundException('Reservation not found.');
            }

            const cloudbedsReservation = response.data.data[0];

            if (!cloudbedsReservation || !cloudbedsReservation.reservationID) {
                throw new NotFoundException('Reservation not found.');
            }

            const mappedResponse: ReservationResponseDto = {
                reservationId: cloudbedsReservation.reservationID,
                checkInDate: cloudbedsReservation.startDate,
                checkOutDate: cloudbedsReservation.endDate,
                roomType: '',
                guest: {
                    id: cloudbedsReservation.guestID,
                    firstName: cloudbedsReservation.guestName.split(' ')[0],
                    lastName: cloudbedsReservation.guestName.split(' ').slice(1).join(' '),
                    email: '',
                },
            };

            return mappedResponse;
        } catch (error) {
            console.error('🔥 ERROR IN CATCH 🔥');
            console.error('error.code:', error.code);
            console.error('error.response?.status:', error.response?.status);
            console.error('error.response?.data:', JSON.stringify(error.response?.data));

            if (error.code === 'ECONNABORTED') {
                throw new HttpException('Cloudbeds timeout.', HttpStatus.REQUEST_TIMEOUT);
            }

            if (error.response) {
                const status = error.response.status;
                const message = error.response.data?.message || '';

                if (status === 400 || status === 404) {
                    if (message.toLowerCase().includes('property') || message.toLowerCase().includes('propertyid')) {
                        throw new NotFoundException('Property not found.');
                    } else if (message.toLowerCase().includes('reservation') || message.toLowerCase().includes('reservationid')) {
                        throw new NotFoundException('Reservation not found.');
                    }
                }

                if (status === 401) {
                    throw new UnauthorizedException('Invalid API Key.');
                }

                if (status === 403) {
                    throw new UnauthorizedException('Forbidden.');
                }
            }

            throw new NotFoundException('Invalid reservationId or propertyId.');
        }
    }
}
