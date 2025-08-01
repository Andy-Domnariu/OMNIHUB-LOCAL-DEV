import { IsNumber, IsOptional, IsString } from 'class-validator';

export class GetOSAccessHabitacionDto {
  @IsString()
  instance: string;

  @IsString()
  apikey: string;

  @IsOptional()
  @IsNumber()
  id?: number;

  @IsOptional()
  @IsString()
  codigoInterface?: string;
}
