import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { CloudbedsConfigService } from '../services/cloudbeds-config.service';
import { CloudbedsAvailabilityService } from '../services/cloudbeds-availability.service';
import { GetAvailabilityController } from './queries/get-availability.controller';
import { GetOSAccessHabitacionUseCase } from '../../services/osaccess/habitacion/queries/get-osaccess-habitacion/get-osaccess-habitacion.use-case';

@Module({
   imports: [ConfigModule, HttpModule],
   controllers: [GetAvailabilityController],
   providers: [
      CloudbedsConfigService,
      CloudbedsAvailabilityService,
      GetOSAccessHabitacionUseCase,
   ],
   exports: [CloudbedsAvailabilityService],
})
export class CloudbedsAvailabilityModule { }
