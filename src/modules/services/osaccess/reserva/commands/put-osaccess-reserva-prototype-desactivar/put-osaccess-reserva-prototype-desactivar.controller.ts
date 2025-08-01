import { Controller, Put, Param, Query } from '@nestjs/common';
import { PutOSAccessReservaPrototypeDesactivarDto } from './put-osaccess-reserva-prototype-desactivar.dto';
import { PutOSAccessReservaPrototypeDesactivarUseCase } from './put-osaccess-reserva-prototype-desactivar.use-case';

@Controller('osaccess')
export class PutOSAccessReservaPrototypeDesactivarController {
  constructor(
    private readonly putOSAccessReservaPrototypeDesactivarUseCase: PutOSAccessReservaPrototypeDesactivarUseCase,
  ) {}

  @Put('reservas/:id/prototype-desactivar')
  async putOSAccessReservaPrototypeDesactivar(
    @Param('id') id: string,
    @Query()
    putOSAccessReservaPrototypeDesactivarDto: PutOSAccessReservaPrototypeDesactivarDto,
  ) {
    putOSAccessReservaPrototypeDesactivarDto.id = Number(id);
    return this.putOSAccessReservaPrototypeDesactivarUseCase.execute(
      putOSAccessReservaPrototypeDesactivarDto,
    );
  }
}
