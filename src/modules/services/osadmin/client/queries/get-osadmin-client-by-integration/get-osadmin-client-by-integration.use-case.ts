import { Injectable, NotFoundException } from '@nestjs/common';
import { GetOSAdminClientByIntegrationDto } from './get-osadmin-client-by-integration.dto';
import { OSADMIN_SERVICE_URL } from 'src/config';
import axios from 'axios';
import { PostOSAdminAuthLoginUseCase } from '../../../auth/commands/post-osadmin-auth-login/post-osadmin-auth-login.use-case';

@Injectable()
export class GetOSAdminClientByIntegrationUseCase {
  constructor(
    private readonly postOSAdminAuthLoginUseCase: PostOSAdminAuthLoginUseCase,
  ) {}

  async execute(
    getOSAdminClientByIntegrationDto: GetOSAdminClientByIntegrationDto,
  ): Promise<any> {
    try {
      const { integrationId } = getOSAdminClientByIntegrationDto;

      const { accessToken } = await this.postOSAdminAuthLoginUseCase.execute();

      let filter = '';

      // Build filter.
      if (!!integrationId) {
        filter = encodeURIComponent(
          JSON.stringify({
            where: { integrationId: integrationId },
            fields: [
              'id',
              'nombre',
              'integrationId',
              'adminEmail',
              'adminPassword',
            ],
          }),
        );
      } else {
        return [];
      }

      // Construct the URL with query parameters.
      const url = `${OSADMIN_SERVICE_URL}/api/Clientes?_dc=${Date.now()}&filter=${filter}&page=1&start=0&limit=2000`;

      // Construct headers.
      const headers = {
        Accept: '*/*',
        'Accept-Language': 'es-ES,es;q=0.9',
        Authorization: accessToken,
        Connection: 'keep-alive',
        Origin: 'http://192.168.77.132:3333',
        Referer: 'http://192.168.77.132:3333/',
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
        'X-Requested-With': 'XMLHttpRequest',
        instance: 'osadmin',
      };

      // Make the GET request.
      const response = await axios.get(url, { headers });

      // Verificar si hay datos en la respuesta
      if (!response.data || response.data.length === 0) {
        throw new NotFoundException(
          `No se encontró cliente con integrationId: ${integrationId}`,
        );
      }

      // Check integrationId.
      if (response.data[0].integrationId !== integrationId) {
        return [];
      }

      return response.data[0];
    } catch (error) {
      console.error(
        'Error en GetOSAdminClientByIntegrationUseCase:',
        error.message,
      );
      throw error;
    }
  }
}
