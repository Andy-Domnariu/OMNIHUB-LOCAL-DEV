import { IsOptional, IsString } from 'class-validator';

export class GetOSAdminClientByIntegrationDto {
  @IsOptional()
  @IsString()
  integrationName?: 'sihot' | 'cloudbeds';

  @IsOptional()
  @IsString()
  integrationId?: string;

  @IsOptional()
  @IsString()
  accessToken?: string;
}

export class GetOSAdminClientByIntegrationDtoRes {}
