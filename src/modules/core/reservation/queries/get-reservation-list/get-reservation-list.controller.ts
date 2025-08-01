import { Controller, Get, Query } from '@nestjs/common';
import { GetReservationListDto } from './get-reservation-list.dto';
import { GetReservationListUseCase } from './get-reservation-list.use-case';

@Controller()
export class GetReservationListController {
    constructor(private readonly getReservationListUseCase: GetReservationListUseCase) { }

    @Get("reservations")
    async getReservationList(@Query() getReservationListDto: GetReservationListDto) {
        return this.getReservationListUseCase.execute(getReservationListDto);
    }
}
