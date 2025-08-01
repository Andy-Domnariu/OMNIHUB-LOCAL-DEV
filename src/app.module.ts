import { Module } from '@nestjs/common';
import { CloudbedsModule } from './modules/cloudbeds/cloudbeds.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    
    // ✅ SOLO el módulo CloudbedsModule limpio siguiendo patrón sihot
    CloudbedsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
