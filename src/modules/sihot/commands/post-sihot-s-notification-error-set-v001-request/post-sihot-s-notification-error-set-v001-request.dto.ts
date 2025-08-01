import { IsOptional, IsString } from 'class-validator';

export class PostSihotSNotificationErrorSetV001RequestDto {
  @IsString()
  securityId: string;

  @IsString()
  taskObjId: string;

  @IsOptional()
  @IsString()
  errorMessage?: string;
}
