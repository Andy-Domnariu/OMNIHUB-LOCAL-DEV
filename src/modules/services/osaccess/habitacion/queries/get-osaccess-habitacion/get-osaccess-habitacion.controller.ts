import { Controller, Get, Param, Query } from '@nestjs/common';
import { GetOSAccessHabitacionUseCase } from './get-osaccess-habitacion.use-case';
import { GetOSAccessHabitacionDto } from './get-osaccess-habitacion.dto';

@Controller('osaccess')
export class GetOSAccessHabitacionController {
  constructor(
    private readonly getOSAccessHabitacionUseCase: GetOSAccessHabitacionUseCase,
  ) {}

  @Get('habitaciones/codigo-interface/:codigoInterface')
  async getOSAccessHabitacionByCodigoInterface(
    @Param('codigoInterface') codigoInterface: string,
    @Query()
    getOSAccessHabitacionDto: GetOSAccessHabitacionDto,
  ): Promise<any> {
    getOSAccessHabitacionDto.codigoInterface = codigoInterface;
    return this.getOSAccessHabitacionUseCase.execute(getOSAccessHabitacionDto);
  }

  @Get('habitaciones/:id')
  async getOSAccessHabitacion(
    @Param('id') id: string,
    @Query() getOSAccessHabitacionDto: GetOSAccessHabitacionDto,
  ): Promise<any> {
    getOSAccessHabitacionDto.id = parseInt(id);
    return this.getOSAccessHabitacionUseCase.execute(getOSAccessHabitacionDto);
  }

  @Get('habitaciones')
  async getOSAccessHabitaciones(
    @Query() getOSAccessHabitacionDto: GetOSAccessHabitacionDto,
  ): Promise<any> {
    return this.getOSAccessHabitacionUseCase.execute(getOSAccessHabitacionDto);
  }
}
