import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import axios from 'axios';
import {
  PostOSAccessAuthLoginDto,
  PostOSAccessAuthLoginDtoRes,
} from './post-osaccess-auth-login.dto';
import { OSACCESS_SERVICE_URL } from 'src/config';

@Injectable()
export class PostOSAccessAuthLoginUseCase {
  constructor() {}

  async execute(
    postOSAccessAuthLoginDto: PostOSAccessAuthLoginDto,
  ): Promise<any> {
    try {
      const { instance, email, password } = postOSAccessAuthLoginDto;

      // Validate required fields.
      if (!email || !password) {
        throw new Error(
          'Missing required fields: instance, email and password',
        );
      }

      // Construct the external service URL.
      const url = `${OSACCESS_SERVICE_URL}/api/Usuarios/login?include=user`;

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
        instance: instance,
      };

      // Make the request using axios.
      const response = await axios.post(url, body, { headers });

      // Return only the accessToken.
      const postOSAccessAuthLoginDtoRes: PostOSAccessAuthLoginDtoRes = {
        accessToken: response.data.id,
      };

      return postOSAccessAuthLoginDtoRes;
    } catch (error) {
      if (error.response) {
        if (error.response.status === 401) {
          throw new UnauthorizedException('Invalid Credentials.');
        }
        if (error.response.status === 404) {
          throw new BadRequestException('Instance not found.');
        }
        throw new Error(
          `Configuration retrieval error: ${error.response.data?.message || error.message}`,
        );
      }
      throw error;
    }
  }
}
