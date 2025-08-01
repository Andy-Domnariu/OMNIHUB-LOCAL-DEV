import { Module } from '@nestjs/common';
import { GetOSAccessTarjetaHuespedController } from './queries/get-osaccess-tarjeta-huesped/get-osaccess-tarjeta-huesped.controller';
import { GetOSAccessTarjetaHuespedUseCase } from './queries/get-osaccess-tarjeta-huesped/get-osaccess-tarjeta-huesped.use-case';
import { PutOSAccessTarjetaHuespedPrototypeDesactivarController } from './commands/put-osaccess-tarjeta-huesped-prototype-desactivar/put-osaccess-tarjeta-huesped-prototype-desactivar.controller';
import { PutOSAccessTarjetaHuespedPrototypeDesactivarUseCase } from './commands/put-osaccess-tarjeta-huesped-prototype-desactivar/put-osaccess-tarjeta-huesped-prototype-desactivar.use-case';

@Module({
  imports: [],
  controllers: [
    GetOSAccessTarjetaHuespedController,
    PutOSAccessTarjetaHuespedPrototypeDesactivarController,
  ],
  providers: [
    GetOSAccessTarjetaHuespedUseCase,
    PutOSAccessTarjetaHuespedPrototypeDesactivarUseCase,
  ],
  exports: [
    GetOSAccessTarjetaHuespedUseCase,
    PutOSAccessTarjetaHuespedPrototypeDesactivarUseCase,
  ],
})
export class OSAccessTarjetaHuespedModule {}
