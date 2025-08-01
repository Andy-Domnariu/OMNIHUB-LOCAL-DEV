import { Controller, Get, Query, Res } from '@nestjs/common';
import axios from 'axios';
import { Response } from 'express';

@Controller('api/cloudbeds/getcode')
export class CloudbedsGetCodeController {
   @Get('callback')
   async oauthCallback(@Query('code') code: string, @Res() res: Response) {
      const clientId = process.env.CLOUDBEDS_CLIENT_ID!;
      const clientSecret = process.env.CLOUDBEDS_CLIENT_SECRET!;
      const redirectUri = process.env.CLOUDBEDS_REDIRECT_URI!;

      const form = new URLSearchParams();
      form.append('grant_type', 'urn:ietf:params:oauth:grant-type:api-key');
      form.append('client_id', clientId);
      form.append('client_secret', clientSecret);
      form.append('redirect_uri', redirectUri);
      form.append('code', code);

      try {
         const response = await axios.post('https://hotels.cloudbeds.com/api/v1.1/access_token', form);

         const apiKey = response.data.access_token;

         console.log('API Key obtenida:', apiKey);

         // await this.clientService.saveApiKey(hotelId, apiKey);

         return res.json({ message: 'API Key obtenida correctamente', apiKey });
      } catch (error) {
         console.error('Error obteniendo API Key:', error.response?.data || error.message);
         return res.status(500).json({ error: 'Error obteniendo API Key' });
      }
   }
}
