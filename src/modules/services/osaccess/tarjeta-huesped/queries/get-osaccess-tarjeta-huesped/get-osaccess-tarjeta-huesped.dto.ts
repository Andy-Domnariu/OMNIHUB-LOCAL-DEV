import { IsNumber, IsOptional, IsString } from 'class-validator';

export class GetOSAccessTarjetaHuespedDto {
  @IsString()
  instance: string;

  @IsString()
  apikey: string;

  @IsOptional()
  @IsNumber()
  id?: number;
}
