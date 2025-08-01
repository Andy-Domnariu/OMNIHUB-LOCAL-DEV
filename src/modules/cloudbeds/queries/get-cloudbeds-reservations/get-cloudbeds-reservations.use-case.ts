import { BadRequestException, Injectable } from '@nestjs/common';
import { GetCloudbedsReservationsDto } from './get-cloudbeds-reservations.dto';
import { GetCloudbedsClientUseCase } from 'src/modules/core/cloudbeds-client/queries/get-cloudbeds-client/get-cloudbeds-client.use-case';
import { CLOUDBEDS_SERVICE_URL } from 'src/config';
import axios from 'axios';

@Injectable()
export class GetCloudbedsReservationsUseCase {
   constructor(
      private readonly getCloudbedsClientUseCase: GetCloudbedsClientUseCase,
   ) { }

   async execute(getCloudbedsReservationsDto: GetCloudbedsReservationsDto): Promise<any> {
      try {
         const { propertyId } = getCloudbedsReservationsDto;

         if (!propertyId) {
            throw new BadRequestException('Apikey is required');
         }

         const cloudbedsClient = await this.getCloudbedsClientUseCase.execute({
            cloudbedsPropertyId: propertyId.toString()
         });

         console.log('cloudbedsClient', cloudbedsClient)

         const url = `${CLOUDBEDS_SERVICE_URL}/getReservations`;

         const headers = {
            'x-api-key': cloudbedsClient.cloudbedsApiKey
         };

         const response = await axios.get(url, { headers });

         return response.data;
      } catch (error) {
         throw error
      }
   }
}
