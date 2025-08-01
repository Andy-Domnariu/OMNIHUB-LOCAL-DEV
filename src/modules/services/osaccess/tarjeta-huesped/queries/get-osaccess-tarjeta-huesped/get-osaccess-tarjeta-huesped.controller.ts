import { Controller, Get, Param, Query } from '@nestjs/common';
import { GetOSAccessTarjetaHuespedUseCase } from './get-osaccess-tarjeta-huesped.use-case';
import { GetOSAccessTarjetaHuespedDto } from './get-osaccess-tarjeta-huesped.dto';

@Controller('osaccess')
export class GetOSAccessTarjetaHuespedController {
  constructor(
    private readonly getOSAccessTarjetaHuespedUseCase: GetOSAccessTarjetaHuespedUseCase,
  ) {}

  @Get('tarjetas-huesped/:id')
  async getOSAccessTarjetaHuesped(
    @Param('id') id: string,
    @Query() getOSAccessTarjetaHuespedDto: GetOSAccessTarjetaHuespedDto,
  ) {
    getOSAccessTarjetaHuespedDto.id = Number(id);
    return this.getOSAccessTarjetaHuespedUseCase.execute(
      getOSAccessTarjetaHuespedDto,
    );
  }

  @Get('tarjetas-huesped')
  async getOSAccessTarjetaHuespeds(
    @Query() getOSAccessTarjetaHuespedDto: GetOSAccessTarjetaHuespedDto,
  ) {
    return this.getOSAccessTarjetaHuespedUseCase.execute(
      getOSAccessTarjetaHuespedDto,
    );
  }
}
