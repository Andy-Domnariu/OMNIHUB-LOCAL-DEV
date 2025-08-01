import { Transform } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class PostOSAccessGenerateRapPasscodeDto {
  @IsString()
  instance: string;

  @IsString()
  apikey: string;

  @IsString()
  email: string;

  @Transform(({ value }) => CTU.transformToNumber(value))
  @IsNumber()
  plantillaId: number;

  @IsString()
  fechaEntrada: string;

  @IsString()
  fechaSalida: string;

  @Transform(({ value }) => CTU.transformToBoolean(value))
  @IsBoolean()
  invalidar: boolean;

  @IsOptional()
  @IsString()
  telefono?: string;

  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsArray()
  @IsNumber({}, { each: true })
  habitacionesIds: number[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsArray()
  @IsNumber({}, { each: true })
  areasComunesIds?: number[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsArray()
  @IsNumber({}, { each: true })
  accesoPisosAscensor?: number[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsArray()
  @IsNumber({}, { each: true })
  ascensoresInfo?: number[];
}
