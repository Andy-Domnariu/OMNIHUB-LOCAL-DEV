import { IsString, IsNotEmpty, IsArray, IsOptional, IsUrl } from 'class-validator';

export class SubscribeWebhooksDto {
  @IsString()
  @IsNotEmpty()
  cloudbedsApiKey: string;

  @IsString()
  @IsNotEmpty()
  propertyId: string;

  @IsUrl()
  @IsNotEmpty()
  webhookUrl: string;

  @IsArray()
  @IsOptional()
  events?: string[];

  @IsString()
  @IsOptional()
  instance?: string;
}