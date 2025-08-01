import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class PostReservationDto {
  @Type(() => Number)
  @IsNumber()
  clientId: number;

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
