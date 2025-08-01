import { Controller, Body, Get } from '@nestjs/common';
import { GetCloudbedsReservationsDto } from './get-cloudbeds-reservations.dto';
import { GetCloudbedsReservationsUseCase } from './get-cloudbeds-reservations.use-case';

@Controller()
export class GetCloudbedsReservationsController {
   constructor(private readonly getCloudbedsReservationsUseCase: GetCloudbedsReservationsUseCase) { }

   @Get('cloudbeds/reservations')
   async getReservations(@Body() getCloudbedsReservationsDto: GetCloudbedsReservationsDto) {
      return this.getCloudbedsReservationsUseCase.execute(getCloudbedsReservationsDto);
   }
}