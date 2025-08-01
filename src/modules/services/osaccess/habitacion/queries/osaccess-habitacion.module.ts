import { Module } from '@nestjs/common';
import { GetOSAccessHabitacionController } from './get-osaccess-habitacion/get-osaccess-habitacion.controller';
import { GetOSAccessHabitacionUseCase } from './get-osaccess-habitacion/get-osaccess-habitacion.use-case';

@Module({
  imports: [],
  controllers: [GetOSAccessHabitacionController],
  providers: [GetOSAccessHabitacionUseCase],
  exports: [GetOSAccessHabitacionUseCase],
})
export class OSAccessHabitacionModule {}
