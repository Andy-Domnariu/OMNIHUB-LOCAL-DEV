import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export class PostOSAccessReservaPrototypeGenerarRapPasscodeDto {
  @IsString()
  instance: string;

  @IsString()
  apikey: string;

  @IsOptional() // Necesario para Params.
  @IsNumber()
  reservaId?: number;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsNumber()
  plantillaId?: number;
}
