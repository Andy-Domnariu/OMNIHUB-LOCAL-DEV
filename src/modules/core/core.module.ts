import { Module } from '@nestjs/common';
import { ClientModule } from './client/client.module';
import { ReservationModule } from './reservation/reservation.module';

@Module({
  imports: [ClientModule, ReservationModule],
  exports: [ClientModule, ReservationModule],
})
export class CoreModule {}
