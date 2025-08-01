import { IsString, IsNumber } from 'class-validator';

export class PutOSAccessReservaMarcarGrabadaDto {
   @IsString()
   instance: string;

   @IsString()
   apikey: string;

   @IsNumber()
   uid: number;
}
