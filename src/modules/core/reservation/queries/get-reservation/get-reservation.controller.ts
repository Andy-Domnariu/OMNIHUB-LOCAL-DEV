import { Controller, Get, Param, Query } from '@nestjs/common';
import { GetReservationUseCase } from './get-reservation.use-case';
import { GetReservationDto } from './get-reservation.dto';

@Controller()
export class GetReservationController {
  constructor(private readonly getReservationUseCase: GetReservationUseCase) { }

  // 🔥 Legacy Endpoint (Solo SIHOT)
  @Get('reservations/sihot/:integrationReservationId')
  async getReservationSihot(
    @Param('integrationReservationId') integrationReservationId: string,
    @Query() getReservationDto: GetReservationDto,
  ): Promise<any> {
    getReservationDto.integrationName = 'sihot';
    getReservationDto.integrationReservationId = integrationReservationId;
    return await this.getReservationUseCase.execute(getReservationDto);
  }

  // 🔥 Nuevo Endpoint Multi Integración (Sihot, Cloudbeds, el Tato)
  @Get('reservations/:integrationName/:integrationReservationId')
  async getReservationGeneric(
    @Param('integrationName') integrationName: string,
    @Param('integrationReservationId') integrationReservationId: string,
    @Query() getReservationDto: GetReservationDto,
  ): Promise<any> {
    getReservationDto.integrationName = integrationName;
    getReservationDto.integrationReservationId = integrationReservationId;
    return await this.getReservationUseCase.execute(getReservationDto);
  }
}
