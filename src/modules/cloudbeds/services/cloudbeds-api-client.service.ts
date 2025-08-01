import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { CloudbedsConfigService } from './cloudbeds-config.service';
import { AxiosRequestConfig } from 'axios';

@Injectable()
export class CloudbedsApiClientService {
   constructor(
      private readonly httpService: HttpService,
      private readonly configService: CloudbedsConfigService,
   ) { }

   private get defaultHeaders() {
      return {
         Authorization: `Bearer ${this.configService.apiKey}`,
         Accept: 'application/json',
      };
   }

   private buildHeaders(apiKey?: string) {
      return {
         Authorization: `Bearer ${apiKey || this.configService.apiKey}`,
         Accept: 'application/json',
      };
   }

   // Métodos con API key por defecto (mantener compatibilidad)
   async get<T = any>(endpoint: string, params?: Record<string, any>) {
      return this.getWithApiKey<T>(endpoint, params);
   }

   async post<T = any>(endpoint: string, data: any) {
      return this.postWithApiKey<T>(endpoint, data);
   }

   // Nuevos métodos con API key dinámico
   async getWithApiKey<T = any>(
      endpoint: string, 
      params?: Record<string, any>, 
      apiKey?: string
   ) {
      const config: AxiosRequestConfig = {
         headers: this.buildHeaders(apiKey),
         params,
      };

      const response = await this.httpService.axiosRef.get<T>(
         `${this.configService.baseUrl}${endpoint}`,
         config,
      );
      return response.data;
   }

   async postWithApiKey<T = any>(
      endpoint: string, 
      data: any, 
      apiKey?: string
   ) {
      const config: AxiosRequestConfig = {
         headers: this.buildHeaders(apiKey),
      };

      const response = await this.httpService.axiosRef.post<T>(
         `${this.configService.baseUrl}${endpoint}`,
         data,
         config,
      );
      return response.data;
   }
}
