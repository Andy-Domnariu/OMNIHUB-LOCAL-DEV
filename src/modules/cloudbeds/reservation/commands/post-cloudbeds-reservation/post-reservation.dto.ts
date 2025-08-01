import {
   IsString,
   IsNotEmpty,
   IsDateString,
   IsArray,
   IsNumber,
   IsOptional,
} from 'class-validator';

/**
 * DTO que recibe Cloudbeds en POST /cloudbeds/reservation
 * - apiKey        : la clave que Cloudbeds envía para autenticar
 * - propertyId    : hotel_id que Cloudbeds usa para diferenciar propiedades
 * - arrivalDate   : fecha de entrada (ISO string)
 * - departureDate : fecha de salida (ISO string)
 * - habitacionesIds    : array de IDs de habitaciones (se mapea a OSAccess.habitacionesIds)
 * - areasComunesIds?   : array opcional de IDs de áreas comunes
 */
export class PostReservationDto {
   @IsString()
   @IsNotEmpty()
   apiKey: string;

   @IsString()
   @IsNotEmpty()
   propertyId: string;

   @IsDateString()
   @IsNotEmpty()
   arrivalDate: string;

   @IsDateString()
   @IsNotEmpty()
   departureDate: string;

   @IsArray()
   @IsNumber({}, { each: true })
   habitacionesIds: number[];

   @IsOptional()
   @IsArray()
   @IsNumber({}, { each: true })
   areasComunesIds?: number[];
}
