import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class RegisterClientDto {
  @IsString()
  @IsNotEmpty()
  instance: string;

  @IsString()
  @IsNotEmpty()
  apikey: string;

  @IsString()
  @IsNotEmpty()
  cloudbedsApiKey: string;

  @IsString()
  @IsOptional()
  hotelId?: string;

  @IsString()
  @IsOptional()
  subdominio?: string;
}