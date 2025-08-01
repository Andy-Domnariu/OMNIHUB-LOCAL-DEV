import { IsString } from 'class-validator';

export class PostSihotSPersonRoompinAssignV001RequestDto {
  @IsString()
  securityId: string;

  @IsString()
  personObjId: string;

  @IsString()
  pin: string;

  @IsString()
  pinValidUntilDate: string; // Format 2025-05-30
}
