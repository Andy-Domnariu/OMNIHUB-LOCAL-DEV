import { IsString } from 'class-validator';

export class PostOSAdminAuthLoginDto {
  @IsString()
  email?: string;

  @IsString()
  password?: string;
}

export class PostOSAdminAuthLoginDtoRes {
  accessToken: string;
}
