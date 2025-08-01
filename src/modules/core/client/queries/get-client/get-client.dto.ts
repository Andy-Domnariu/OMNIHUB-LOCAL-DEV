import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class GetClientDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  osadminId?: number;

  @IsOptional()
  @IsString()
  integrationName?: string;

  @IsOptional()
  @IsString()
  integrationId?: string;
}
