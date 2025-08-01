import { IsString, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class GuestDto {
  @ApiProperty({ example: 'g123' })
  @IsString()
  guestID: string;

  @ApiProperty({ example: 'John' })
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @IsString()
  lastName: string;

  @ApiProperty({ example: 'john.doe@example.com', required: false })
  @IsString()
  @IsOptional()
  email?: string;

  @ApiProperty({ example: '+1234567890', required: false })
  @IsString()
  @IsOptional()
  phone?: string;
}

export class ReservationDto {
  @ApiProperty({ example: '2025-06-01' })
  @IsString()
  startDate: string;

  @ApiProperty({ example: '2025-06-05' })
  @IsString()
  endDate: string;

  @ApiProperty({ example: '7890' })
  @IsString()
  roomID: string;

  @ApiProperty({ example: 'confirmed' })
  @IsString()
  status: string;

  @ApiProperty({ example: 'Late check-in requested', required: false })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiProperty({ type: GuestDto })
  @ValidateNested()
  @Type(() => GuestDto)
  guest: GuestDto;
}

export class PostCloudbedsWebhookDto {
  @ApiProperty({ example: '123456' })
  @IsString()
  propertyID: string;

  @ApiProperty({ example: '654321' })
  @IsString()
  reservationID: string;

  @ApiProperty({ example: 'reservation.created' })
  @IsString()
  eventType: string;

  @ApiProperty({ example: '2025-05-30T10:00:00Z' })
  @IsString()
  createdDateUtc: string;

  @ApiProperty({ example: '2025-05-30T11:00:00Z' })
  @IsString()
  updatedDateUtc: string;

  @ApiProperty({ type: ReservationDto })
  @ValidateNested()
  @Type(() => ReservationDto)
  reservation: ReservationDto;
}
