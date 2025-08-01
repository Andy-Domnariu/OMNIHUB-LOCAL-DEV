import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { PostOSAccessParametrosTarjetaUpkeyDto } from './post-osaccess-parametros-tarjeta-upkey.dto';

@Injectable()
export class PostOSAccessParametrosTarjetaUpkeyUseCase {
   async execute(input: PostOSAccessParametrosTarjetaUpkeyDto): Promise<any> {
      const { uid, skipWarning = true, invalidar = false, instance, apikey } = input;

      const url = `https://${instance}.gw0.es/api/reservas/parametrosTarjetaUpkey`;

      const response = await axios.post(url, {
         uid,
         skipWarning,
         invalidar,
      }, {
         headers: {
            'X-API-KEY': apikey,
            'Content-Type': 'application/json',
         },
      });

      return response.data;
   }
}
