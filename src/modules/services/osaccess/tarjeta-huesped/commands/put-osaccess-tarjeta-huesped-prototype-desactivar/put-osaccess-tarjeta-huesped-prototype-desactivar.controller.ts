import { Controller, Put, Param, Query } from '@nestjs/common';
import { PutOSAccessTarjetaHuespedPrototypeDesactivarDto } from './put-osaccess-tarjeta-huesped-prototype-desactivar.dto';
import { PutOSAccessTarjetaHuespedPrototypeDesactivarUseCase } from './put-osaccess-tarjeta-huesped-prototype-desactivar.use-case';

@Controller('osaccess')
export class PutOSAccessTarjetaHuespedPrototypeDesactivarController {
  constructor(
    private readonly putOSAccessTarjetaHuespedPrototypeDesactivarUseCase: PutOSAccessTarjetaHuespedPrototypeDesactivarUseCase,
  ) {}

  @Put('tarjetas-huesped/:id/prototype-desactivar')
  async putOSAccessTarjetaHuespedPrototypeDesactivar(
    @Param('id') id: string,
    @Query()
    putOSAccessTarjetaHuespedPrototypeDesactivarDto: PutOSAccessTarjetaHuespedPrototypeDesactivarDto,
  ) {
    putOSAccessTarjetaHuespedPrototypeDesactivarDto.id = Number(id);
    return this.putOSAccessTarjetaHuespedPrototypeDesactivarUseCase.execute(
      putOSAccessTarjetaHuespedPrototypeDesactivarDto,
    );
  }
}
