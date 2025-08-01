import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class GetCloudbedsReservationDto {
   @IsOptional()
   @IsString()
   reservationId: string;

   @IsString()
   cloudbedsToken: string;
}