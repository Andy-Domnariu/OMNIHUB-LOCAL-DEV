import { IsString, IsOptional, IsEmail } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GetGuestDto {
   @ApiProperty({ example: 'tu-api-key' })
   @IsString()
   apiKey: string;

   @ApiProperty({ example: 'guest_abc123' })
   @IsString()
   guestId: string;

   @ApiProperty({ example: '654321' })
   @IsString()
   propertyId: string;
}

// -----------------------------------------------------------
// Respuesta que te devolverá Cloudbeds cuando pidas un guest
// -----------------------------------------------------------

export class GuestResponseDto {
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
   @IsEmail()
   email: string;

   @ApiProperty({ example: '+1234567890', required: false })
   @IsOptional()
   @IsString()
   phone?: string;

   @ApiProperty({ example: 'United States', required: false })
   @IsOptional()
   @IsString()
   country?: string;

   @ApiProperty({ example: 'New York', required: false })
   @IsOptional()
   @IsString()
   city?: string;

   @ApiProperty({ example: '12345', required: false })
   @IsOptional()
   @IsString()
   postalCode?: string;

   @ApiProperty({ example: '1985-05-20', required: false })
   @IsOptional()
   @IsString()
   birthDate?: string;

   @ApiProperty({ example: 'M', required: false, description: 'M = Male, F = Female' })
   @IsOptional()
   @IsString()
   gender?: string;

   @ApiProperty({ example: 'Passport', required: false })
   @IsOptional()
   @IsString()
   documentType?: string;

   @ApiProperty({ example: '123456789', required: false })
   @IsOptional()
   @IsString()
   documentNumber?: string;

   @ApiProperty({ example: 'Some Address', required: false })
   @IsOptional()
   @IsString()
   address?: string;
}
