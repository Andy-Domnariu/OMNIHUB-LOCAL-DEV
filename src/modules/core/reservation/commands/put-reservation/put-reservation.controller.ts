import { Controller, Put, Param, Body } from '@nestjs/common';
import { PutReservationUseCase } from './put-reservation.use-case';
import { PutReservationDto } from './put-reservation.dto';

@Controller()
export class PutReservationController {
  constructor(private readonly putReservationUseCase: PutReservationUseCase) {}

  @Put('reservation:id')
  async putReservation(
    @Param('id') id: string,
    @Body() putReservationDto: PutReservationDto,
  ) {
    putReservationDto.id = parseInt(id);
    return this.putReservationUseCase.execute(putReservationDto);
  }
}
