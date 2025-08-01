import { Controller, Get, Body, Param } from '@nestjs/common';
import { GetCloudbedsReservationDto } from './get-cloudbeds-reservation.dto';
import { GetCloudbedsReservationUseCase } from './get-cloudbeds-reservation.use-case';

@Controller()
export class GetCloudbedsReservationController {
   constructor(
      private readonly getCloudbedsReservationUseCase: GetCloudbedsReservationUseCase,
   ) { }

   @Get('cloudbeds/reservation/:reservationId')
   async getReservation(@Param('reservationId') reservationId: string, @Body() getCloudbedsReservationDto: GetCloudbedsReservationDto) {
      getCloudbedsReservationDto.reservationId = reservationId;
      return this.getCloudbedsReservationUseCase.execute(getCloudbedsReservationDto);
   }
}
