import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class GetCloudbedsClientDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @IsOptional()
  @IsString()
  osaccessSubdomain?: string;

  @IsOptional()
  @IsString()
  cloudbedsPropertyId?: string;
}
