import { Injectable } from '@nestjs/common';
import { GetOSAdminClientListDto } from './get-osadmin-client-list.dto';
import { OSADMIN_SERVICE_URL } from 'src/config';
import axios from 'axios';

@Injectable()
export class GetOSAdminClientListUseCase {
  constructor() {}

  async execute(
    getOSAdminClientListDto: GetOSAdminClientListDto,
  ): Promise<any> {
    try {
      const accessToken =
        'QYMav1pinkS3Kssh0EFT413P7mBJAcwNNjLGL57PRixrewA5neXDKj6X1SnuDmVV';

      // Construct the URL with query parameters.
      const url = `${OSADMIN_SERVICE_URL}/api/Clientes?_dc=${Date.now()}&page=1&start=0&limit=2000`;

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

      return response.data;
    } catch (error) {
      throw error;
    }
  }
}
