import { Injectable, UnauthorizedException } from '@nestjs/common';
import axios from 'axios';
import {
  PostOSAdminAuthLoginDto,
  PostOSAdminAuthLoginDtoRes,
} from './post-osadmin-auth-login.dto';
import {
  OSADMIN_SERVICE_URL,
  OSADMIN_USER_EMAIL,
  OSADMIN_USER_PASSWORD,
} from 'src/config';

@Injectable()
export class PostOSAdminAuthLoginUseCase {
  constructor() {}

  async execute(postOSAdminAuthLoginDto?: any): Promise<any> {
    try {
      // Usar credenciales proporcionadas o las del archivo .env
      const email = OSADMIN_USER_EMAIL;
      const password = OSADMIN_USER_PASSWORD;

      // Validate required fields.
      if (!email || !password) {
        throw new Error('Missing required fields: email and password');
      }

      // Construct the external service URL.
      const url = `${OSADMIN_SERVICE_URL}/api/Usuarios/login?include=user`;

      // Construct the request body.
      const body = {
        email,
        password,
      };

      // Construct the request headers.
      const headers = {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Origin: 'http://192.168.77.132:3333',
        Referer: 'http://192.168.77.132:3333/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        'X-Requested-With': 'XMLHttpRequest',
        instance: 'osadmin',
      };

      // Make the request using axios.
      const response = await axios.post(url, body, { headers });

      // Return only the accessToken.
      const postOSAdminAuthLoginDtoRes: PostOSAdminAuthLoginDtoRes = {
        accessToken: response.data.id,
      };

      return postOSAdminAuthLoginDtoRes;
    } catch (error) {
      console.error('Error en autenticación OSAdmin:', error.message);
      if (error.response && error.response.status === 401) {
        throw new UnauthorizedException('Credenciales inválidas para OSAdmin.');
      }
      throw error;
    }
  }
}
