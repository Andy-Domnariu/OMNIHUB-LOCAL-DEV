import { Body, Controller, Param, Post } from '@nestjs/common';
import { PostOSAccessReservaPrototypeGenerarRapPasscodeUseCase } from './post-osaccess-reserva-prototype-generar-rap-passcode.use-case';
import { PostOSAccessReservaPrototypeGenerarRapPasscodeDto } from './post-osaccess-reserva-prototype-generar-rap-passcode.dto';

@Controller('osaccess')
export class PostOSAccessReservaPrototypeGenerarRapPasscodeController {
  constructor(
    private readonly postOSAccessReservaPrototypeGenerarRapPasscodeUseCase: PostOSAccessReservaPrototypeGenerarRapPasscodeUseCase,
  ) {}

  @Post('reservas/:reservaId/prototype-generar-rap-passcode')
  async execute(
    @Param('reservaId') reservaId: string,
    @Body()
    postOSAccessReservaPrototypeGenerarRapPasscodeDto: PostOSAccessReservaPrototypeGenerarRapPasscodeDto,
  ) {
    postOSAccessReservaPrototypeGenerarRapPasscodeDto.reservaId =
      parseInt(reservaId);
    return this.postOSAccessReservaPrototypeGenerarRapPasscodeUseCase.execute(
      postOSAccessReservaPrototypeGenerarRapPasscodeDto,
    );
  }
}
