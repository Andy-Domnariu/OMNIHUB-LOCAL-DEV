import { IsString, IsOptional, IsNumber, IsBoolean, IsDateString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GetReservationDto {
    @ApiProperty({ example: 'tu-api-key' })
    @IsString()
    // @IsNotEmpty()
    @IsOptional()
    apiKey: string;

    @ApiProperty({ example: '123456' })
    @IsString()
    // @IsNotEmpty()
    @IsOptional()
    reservationId: string;

    @ApiProperty({ example: '654321' })
    @IsString()
    // @IsNotEmpty()
    @IsOptional()
    propertyId: string;
}

// -----------------------------------------------------------
// Respuesta que te devolverá Cloudbeds cuando pidas la reserva
// -----------------------------------------------------------

export class GuestDto {
    @ApiProperty({ example: 'guest_abc123' })
    @IsString()
    id: string;

    @ApiProperty({ example: 'John' })
    @IsString()
    firstName: string;

    @ApiProperty({ example: 'Doe' })
    @IsString()
    lastName: string;

    @ApiProperty({ example: 'john.doe@example.com' })
    @IsString()
    email: string;

    @ApiProperty({ example: '+1234567890', required: false })
    @IsOptional()
    @IsString()
    phone?: string;
}

export class ReservationResponseDto {
    @ApiProperty({ example: 'reservation_abc123' })
    @IsString()
    id: string;

    @ApiProperty({ example: 'confirmed' })
    @IsString()
    status: string;

    @ApiProperty({ example: 'Standard Room' })
    @IsString()
    roomTypeName: string;

    @ApiProperty({ example: '2025-06-01' })
    @IsDateString()
    startDate: string;

    @ApiProperty({ example: '2025-06-05' })
    @IsDateString()
    endDate: string;

    @ApiProperty({ type: GuestDto })
    guest: GuestDto;

    @ApiProperty({ example: 2 })
    @IsNumber()
    numberOfGuests: number;

    @ApiProperty({ example: 1 })
    @IsNumber()
    numberOfRooms: number;

    @ApiProperty({ example: 'Reservation notes...', required: false })
    @IsOptional()
    @IsString()
    notes?: string;

    @ApiProperty({ example: 'USD' })
    @IsString()
    currency: string;

    @ApiProperty({ example: 250.00 })
    @IsNumber()
    totalPrice: number;

    @ApiProperty({ example: true })
    @IsBoolean()
    isGroupReservation: boolean;
}
