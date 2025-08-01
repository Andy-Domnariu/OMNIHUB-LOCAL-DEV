import { IsString } from 'class-validator';

export class PostOSAccessAuthLoginDto {
  @IsString()
  instance: string;

  @IsString()
  email: string;

  @IsString()
  password: string;
}

export class PostOSAccessAuthLoginDtoRes {
  accessToken: string;
}
