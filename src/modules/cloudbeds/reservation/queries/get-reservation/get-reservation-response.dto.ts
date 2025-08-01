import { ApiProperty } from '@nestjs/swagger';
import { GuestResponseDto } from '../../../guest/queries/get-guest/get-guest.dto';
import { IsOptional } from 'class-validator';

export class ReservationResponseDto {
   @ApiProperty({ example: 'res_abc123' })
   reservationId: string;

   @ApiProperty({ example: '2025-06-10' })
   checkInDate: string;

   @ApiProperty({ example: '2025-06-15' })
   checkOutDate: string;

   @ApiProperty({ example: 'Deluxe Suite' })
   @IsOptional()
   roomType: string;

   @ApiProperty({ type: GuestResponseDto })
   @IsOptional()
   guest: GuestResponseDto;
}
