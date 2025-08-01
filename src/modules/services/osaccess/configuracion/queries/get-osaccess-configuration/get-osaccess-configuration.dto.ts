import { IsString } from 'class-validator';

export class GetOSAccessConfigurationDto {
  @IsString()
  instance: string;

  @IsString()
  accessToken: string;
}
