import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { swaggerConfig, swaggerDocumentOptions } from './config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import * as fs from 'fs';
import * as path from 'path';

async function bootstrap() {
  // HTTPS Certification (Optional - falls back to HTTP if certificates not found).
  let httpsOptions = null;
  
  try {
    const keyPath = path.join(__dirname, 'config', 'privkey.pem');
    const certPath = path.join(__dirname, 'config', 'fullchain.pem');
    
    // Check if both certificate files exist
    if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
      httpsOptions = {
        key: fs.readFileSync(keyPath),
        cert: fs.readFileSync(certPath),
      };
      console.log('✅ HTTPS certificates found, starting with HTTPS');
    } else {
      console.log('⚠️  HTTPS certificates not found, starting with HTTP');
    }
  } catch (error) {
    console.log('⚠️  Error loading HTTPS certificates, starting with HTTP:', error.message);
  }

  const app = await NestFactory.create(AppModule, {
    ...(httpsOptions && { httpsOptions }),
    cors: true, // Habilitar CORS para todas las rutas
  });

  // Pipes.
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true, // Transform input payload into class instances.
      whitelist: true, // Remove unknown fields from the DTO.
      forbidNonWhitelisted: false, // Throw an error if there are unallowed fields.
      validationError: { target: false }, // Do not include the validated object in errors.
    }),
  );

  // Swagger.
  const document = SwaggerModule.createDocument(
    app,
    swaggerConfig,
    swaggerDocumentOptions,
  );
  SwaggerModule.setup('api/docs', app, document);

  // App listen.
  await app.listen(50000, () => {
    const protocol = httpsOptions ? 'https' : 'http';
    console.log(`NestJS server running at ${protocol}://localhost:50000`);
    console.log('WebSocket server running at ws://localhost:50005');
  });
}

bootstrap();
