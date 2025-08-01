import { Body, Controller, Post } from '@nestjs/common';
import { PostOSAccessReservaDto } from './post-osaccess-reserva.dto';
import { PostOSAccessReservaUseCase } from './post-osaccess-reserva.use-case';

@Controller('osaccess')
export class PostOSAccessReservaController {
  constructor(
    private readonly postOSAccessReservaUseCase: PostOSAccessReservaUseCase,
  ) {}

  @Post('reservas')
  async postOSAccessReserva(
    @Body() postOSAccessReservaDto: PostOSAccessReservaDto,
  ) {
    return this.postOSAccessReservaUseCase.execute(postOSAccessReservaDto);
  }
}
