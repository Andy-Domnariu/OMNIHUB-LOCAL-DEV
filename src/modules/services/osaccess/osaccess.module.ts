import { Module } from '@nestjs/common';
import { OSAccessConfigurationModule } from './configuracion/osaccess-configuration.module';
import { OSAccessAuthModule } from './auth/osaccess-auth.module';
import { OSAccessReservaModule } from './reserva/osaccess-reserva.module';
import { OSAccessHabitacionModule } from './habitacion/queries/osaccess-habitacion.module';
import { OSAccessTarjetaHuespedModule } from './tarjeta-huesped/osaccess-tarjeta-huesped.module';

@Module({
  imports: [
    OSAccessAuthModule,
    OSAccessConfigurationModule,
    OSAccessHabitacionModule,
    OSAccessReservaModule,
    OSAccessTarjetaHuespedModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    OSAccessAuthModule,
    OSAccessConfigurationModule,
    OSAccessHabitacionModule,
    OSAccessReservaModule,
    OSAccessTarjetaHuespedModule,
  ],
})
export class OSAccessModule {}
