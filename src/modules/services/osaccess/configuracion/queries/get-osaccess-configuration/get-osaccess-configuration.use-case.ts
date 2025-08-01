import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import axios from 'axios';
import { GetOSAccessConfigurationDto } from './get-osaccess-configuration.dto';
import { OSACCESS_SERVICE_URL } from 'src/config';

@Injectable()
export class GetOSAccessConfigurationUseCase {
  constructor() {}

  async execute(
    getOSAccessConfigurationDto: GetOSAccessConfigurationDto,
  ): Promise<any> {
    try {
      const { instance, accessToken } = getOSAccessConfigurationDto;

      // Validate required fields.
      if (!instance || !accessToken) {
        throw new Error('Missing required fields: instance and accessToken');
      }

      // Build filter.
      const encodedFilter = encodeURIComponent(
        JSON.stringify({
          include: ['configuracion', 'grabadores'],
        }),
      );

      // Construct the full request URL.
      const url = `${OSACCESS_SERVICE_URL}/api/Hoteles/1?filter=${encodedFilter}`;

      // Configure headers.
      const headers = {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: accessToken,
        'X-OSAccessweb-version': '11.1.0',
        'X-Requested-With': 'XMLHttpRequest',
        instance: instance,
      };

      // Make the GET request.
      const response = await axios.get(url, { headers });

      // Return only the configuration.
      return response.data.configuracion;
    } catch (error) {
      if (error.response) {
        if (error.response.status === 401) {
          throw new UnauthorizedException('Invalid token.');
        }
        if (error.response.status === 404) {
          throw new NotFoundException('Instance not found.');
        }
        throw new Error(
          `Configuration retrieval error: ${error.response.data?.message || error.message}`,
        );
      }
      throw error;
    }
  }
}
