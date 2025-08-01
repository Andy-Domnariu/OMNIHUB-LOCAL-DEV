import { IsString } from 'class-validator';

export class PostSihotSNotificationConfirmV001RequestDto {
  @IsString()
  securityId: string;

  @IsString()
  taskObjId: string;
}
