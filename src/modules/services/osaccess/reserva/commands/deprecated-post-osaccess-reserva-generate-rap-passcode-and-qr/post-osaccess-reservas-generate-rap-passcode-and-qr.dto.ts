import { Type } from 'class-transformer';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class PostOSAccessReservasGenerateRapPasscodeAndQRDto {
  @IsString()
  instance: string;

  @IsOptional()
  @IsString()
  apikey?: string;

  @IsOptional()
  @IsString()
  accessToken?: string;

  @IsOptional()
  @Type(() => Number)
  bookId?: number;

  // Mandatory.
  @IsString()
  roomNo: string;

  // Mandatory.
  @IsString()
  dateTimeCheckin: string;

  // Mandatory.
  @IsString()
  dateTimeCheckout: string;

  @IsOptional()
  @IsString()
  dateTimeValidityQR?: string;

  @IsOptional()
  @IsString()
  additionalRoomNo1?: string;

  @IsOptional()
  @IsString()
  additionalRoomNo2?: string;

  @IsOptional()
  @IsString()
  commonAreasAndLifts?: string;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  invalidatePreviousPassCodes?: boolean;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  passCode?: boolean;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  qr?: boolean;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  sendEmail?: boolean;

  @IsOptional()
  @Type(() => Number)
  templateId?: number;

  @IsOptional()
  @IsString()
  email?: string;
}
