import { IsString, IsNotEmpty, IsDateString } from 'class-validator';

/**
 * DTO para GET /cloudbeds/availability
 */
export class GetAvailabilityDto {
   @IsString()
   @IsNotEmpty()
   apiKey: string;

   @IsString()
   @IsNotEmpty()
   propertyId: string;

   @IsDateString()
   @IsNotEmpty()
   startDate: string;

   @IsDateString()
   @IsNotEmpty()
   endDate: string;
}
