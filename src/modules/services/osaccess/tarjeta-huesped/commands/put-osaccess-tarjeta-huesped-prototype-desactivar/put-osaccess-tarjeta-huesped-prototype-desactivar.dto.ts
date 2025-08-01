import { IsNumber, IsOptional, IsString } from 'class-validator';

export class PutOSAccessTarjetaHuespedPrototypeDesactivarDto {
  @IsString()
  instance: string;

  @IsString()
  apikey: string;

  @IsOptional()
  @IsNumber()
  id: number;
}
