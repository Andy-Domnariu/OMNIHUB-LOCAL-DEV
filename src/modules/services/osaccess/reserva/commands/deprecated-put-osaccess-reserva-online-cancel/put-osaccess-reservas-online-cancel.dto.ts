import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class PutOSAccessReservasOnlineCancelDto {
  @IsString()
  instance: string;

  @IsOptional()
  @IsString()
  apikey?: string;

  @IsOptional()
  @IsString()
  accessToken?: string;

  // Mandatory.
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  reservationId: number;
}
