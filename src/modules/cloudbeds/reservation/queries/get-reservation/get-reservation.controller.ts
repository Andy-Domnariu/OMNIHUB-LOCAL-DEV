import { Controller, Get, Param, Query } from '@nestjs/common';
import { GetReservationUseCase } from './get-reservation.use-case';
import { ApiResponse } from '@nestjs/swagger';
import { ReservationResponseDto } from './get-reservation-response.dto';
import { GetReservationDto } from './get-reservation.dto';

@Controller('reservations')
export class GetReservationController {
  constructor(private readonly GetReservationUseCase: GetReservationUseCase) { }

  /*   @Get(':osadminId')
    async getReservation(@Param() getReservationDto: GetReservationDto): Promise<any> {
      return await this.GetReservationUseCase.execute(getReservationDto);
    } */
  @Get()
  @ApiResponse({ status: 200, type: ReservationResponseDto })
  async getReservation(@Query() getReservationDto: GetReservationDto): Promise<ReservationResponseDto> {
    console.log('🎯 Entró al controller con DTO:', getReservationDto);
    return this.GetReservationUseCase.execute(getReservationDto);
  }
}
