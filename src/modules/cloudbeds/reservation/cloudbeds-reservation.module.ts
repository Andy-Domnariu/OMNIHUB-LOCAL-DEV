import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';

import { CloudbedsConfigService } from '../services/cloudbeds-config.service';
import { CloudbedsReservationService } from '../services/cloudbeds-reservation.service';

import { GetReservationController } from './queries/get-reservation/get-reservation.controller';
import { PostReservationController } from './commands/post-cloudbeds-reservation/post-reservation.controller';

@Module({
    imports: [
        ConfigModule,
        HttpModule,
    ],
    controllers: [
        GetReservationController,
        PostReservationController,
    ],
    providers: [
        CloudbedsConfigService,
        CloudbedsReservationService,
    ],
    exports: [
        CloudbedsReservationService,
    ],
})
export class CloudbedsReservationModule { }