import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class GetReservationDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @IsOptional()
  @IsString()
  integrationName?: string; // ["sihot"] o ["cloudbeds"]

  @IsOptional()
  @IsString()
  integrationReservationId?: string; // Sihot reservationObjectId.

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  osaccessReservationId?: number;

  @IsOptional()
  @IsString()
  apiKey?: string; // 🔥 API Key de Cloudbeds (para llamadas con Bearer)

  @IsOptional()
  @IsString()
  propertyId?: string; // 🔥 PropertyID en Cloudbeds (necesario para sus endpoints)
}
