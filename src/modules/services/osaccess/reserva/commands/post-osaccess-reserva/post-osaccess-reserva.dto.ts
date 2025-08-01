import { IsOptional, IsArray, IsNumber, IsString } from 'class-validator';

export class PostOSAccessReservaDto {
  @IsString()
  instance: string;

  @IsString()
  apikey: string;

  @IsString()
  fechaEntrada: string;

  @IsString()
  fechaSalida: string;

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  habitacionesIds: number[];

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  areasComunesIds: number[];
}
