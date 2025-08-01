import { IsNumber, IsOptional, IsString } from 'class-validator';

export class GetOSAccessReservaDto {
  @IsString()
  instance: string;

  @IsString()
  apikey: string;

  @IsOptional()
  @IsNumber()
  id?: number;
}
