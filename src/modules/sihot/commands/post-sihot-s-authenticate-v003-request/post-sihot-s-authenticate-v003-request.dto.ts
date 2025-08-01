import { IsString } from 'class-validator';

export class PostSihotSAutenticateV003RequestDto {
  @IsString()
  user: string;

  @IsString()
  password: string;

  @IsString()
  hotel: string;

  @IsString()
  product: string;
}
