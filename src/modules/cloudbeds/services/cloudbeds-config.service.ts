import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CloudbedsConfigService {
   constructor(private readonly configService: ConfigService) { }

   /** La apiKey principal, leída de .env */
   get apiKey(): string {
      const key = this.configService.get<string>('CLOUDBEDS_API_KEY');
      if (!key) {
         throw new Error('Cloudbeds API Key not configured');
      }
      return key;
   }

   /** URL base de la API de Cloudbeds */
   get baseUrl(): string {
      const url = this.configService.get<string>('CLOUDBEDS_API_BASE_URL');
      if (!url) {
         throw new Error('Cloudbeds Base URL not configured');
      }
      return url;
   }

   /**
    * Método que valida una apiKey entrante
    */
   validateApiKey(apiKey: string): boolean {
      return apiKey === this.apiKey;
   }
}