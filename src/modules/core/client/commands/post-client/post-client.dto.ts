import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class PostClientDto {
  @Type(() => Number)
  @IsNumber()
  osadminId: number;

  @IsString()
  instanceId: string;

  @IsString()
  osaccessApiKey: string;

  @IsOptional()
  @IsString()
  integrationName: string;

  @IsOptional()
  @IsString()
  integrationId: string;

  @IsOptional()
  @IsString()
  integrationUser: string;

  @IsOptional()
  @IsString()
  integrationPassword: string;

  @IsOptional()
  @IsString()
  integrationProduct: string;

  @IsOptional()
  @IsString()
  integrationApiKey: string;
}
