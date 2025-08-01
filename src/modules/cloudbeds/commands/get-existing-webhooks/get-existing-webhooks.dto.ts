import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class GetExistingWebhooksDto {
  @IsString()
  @IsNotEmpty()
  cloudbedsApiKey: string;

  @IsString()
  @IsNotEmpty()
  propertyId: string;

  @IsString()
  @IsOptional()
  status?: string; // 'active', 'inactive', etc.
}