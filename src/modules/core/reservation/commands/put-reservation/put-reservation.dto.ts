import { IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { IsNumber } from 'class-validator';

export class PutReservationDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id: number;

  @IsString()
  integrationReservationId: string;

  @Type(() => Number)
  @IsNumber()
  osaccessReservationId: number;

  @IsString()
  rawOsaccessResponse: string;

  @IsOptional()
  @IsString()
  extra?: string;
}
