import * as dotenv from 'dotenv';
import { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';
import { DocumentBuilder } from '@nestjs/swagger';
import { SwaggerDocumentOptions } from '@nestjs/swagger';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

dotenv.config();

// Load environment variables.
export const {
  NODE_ENV = 'development',
  DB_HOST = 'localhost',
  DB_PORT = '5432',
  DB_USERNAME = 'default',
  DB_PASSWORD = 'password',
  DB_NAME = 'mydatabase',
  OSADMIN_SERVICE_URL = 'http://192.168.77.132:3000',
  OSADMIN_USER_EMAIL = 'admin@maubic.es',
  OSADMIN_USER_PASSWORD = 'Maubic123',
  OSACCESS_SERVICE_URL = 'http://192.168.77.132:3010',
  CLOUDBEDS_SERVICE_URL = "https://api.cloudbeds.com/api/v1.2"
} = process.env;

// apikey cbat_etm81Fll5NfLrMm6yHsx0Nx9zmca3C9W

// TypeORM configuration.
export const typeOrmConfig: TypeOrmModuleOptions = {
  type: 'postgres',
  host: DB_HOST,
  port: parseInt(DB_PORT, 10),
  username: DB_USERNAME,
  password: DB_PASSWORD,
  database: DB_NAME,
  entities: [__dirname + '/../**/*.entity.{js,ts}'],
  synchronize: true,
  ssl: NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  logging: false,  // Para ver  las sentencias SQL.
};

// Swagger configuration.
export const swaggerConfig = new DocumentBuilder()
  .setTitle('Omnihub API Documentation')
  .setDescription('The API description')
  .setVersion('1.0')
  .addTag('Cloudbeds Webhook')
  .build();

export const swaggerDocumentOptions: SwaggerDocumentOptions = {
  deepScanRoutes: true,
  operationIdFactory: (controllerKey: string, methodKey: string) => methodKey,
};

// CORS options.
export const corsOptions: CorsOptions = {
  origin: ['*'],
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  credentials: true,
};
