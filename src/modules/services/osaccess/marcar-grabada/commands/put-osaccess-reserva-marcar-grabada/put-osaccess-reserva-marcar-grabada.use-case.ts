import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { OSACCESS_SERVICE_URL } from 'src/config';
import axios from 'axios';

@Injectable()
export class PutOSAccessReservaMarcarGrabadaUseCase {
   async execute(input: any): Promise<any> {
      const { instance, apikey, uid } = input;

      try {
         const response = await axios.put(
            `${OSACCESS_SERVICE_URL}/api/Reservas/marcarGrabada`,
            { uid },
            {
               headers: {
                  instance,
                  apikey,
                  'Content-Type': 'application/json',
               },
            }
         );

         return response.data;
      } catch (error) {
         throw new InternalServerErrorException('Error al llamar a marcarGrabada: ' + error.message);
      }
   }
}
