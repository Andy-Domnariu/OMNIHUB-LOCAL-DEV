import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { GetGuestDto } from './get-guest.dto';
import { CloudbedsApiClientService } from '../../../services/cloudbeds-api-client.service';

@Injectable()
export class GetGuestUseCase {
   constructor(private readonly apiClient: CloudbedsApiClientService) { }

   async execute(getGuestDto: GetGuestDto): Promise<any> {
      const { apiKey, guestId, propertyId } = getGuestDto;

      if (!apiKey || !guestId || !propertyId) {
         throw new Error('Missing required fields');
      }

      try {
         const endpoint = `/getGuest`;

         const data = await this.apiClient.get(endpoint, {
            propertyID: propertyId,
            guestID: guestId,
         });

         return data;
      } catch (error) {
         if (error.response) {
            if (error.response.status === 401) {
               throw new UnauthorizedException('Invalid API Key.');
            }
            if (error.response.status === 404) {
               throw new NotFoundException('Guest not found.');
            }
            throw new Error(
               `Guest retrieval error: ${error.response.data?.message || error.message}`,
            );
         }
         throw error;
      }
   }
}
