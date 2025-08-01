import { Controller, Get, Param, Query } from '@nestjs/common';
import { GetOSAccessReservaDto } from './get-osaccess-reserva.dto';
import { GetOSAccessReservaUseCase } from './get-osaccess-reserva.use-case';

@Controller('osaccess')
export class GetOSAccessReservaController {
  constructor(
    private readonly getOSAccessReservaUseCase: GetOSAccessReservaUseCase,
  ) {}

  @Get('reservas/:id')
  async getOSAccessReserva(
    @Param('id') id: string,
    @Query() getOSAccessReservaDto: GetOSAccessReservaDto,
  ) {
    getOSAccessReservaDto.id = Number(id);
    return this.getOSAccessReservaUseCase.execute(getOSAccessReservaDto);
  }

  @Get('reservas')
  async getOSAccessReservas(
    @Query() getOSAccessReservaDto: GetOSAccessReservaDto,
  ) {
    return this.getOSAccessReservaUseCase.execute(getOSAccessReservaDto);
  }
}
