import { Type } from 'class-transformer';
import { IsNumber } from 'class-validator';

export class GetCloudbedsReservationsDto {
   @Type(() => Number)
   @IsNumber()
   propertyId: number;
}
