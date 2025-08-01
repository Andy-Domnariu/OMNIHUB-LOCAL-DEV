import { Injectable } from '@nestjs/common';
import { PutReservationDto } from './put-reservation.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Reservation } from '../../entities/reservation.entity';
import { Repository } from 'typeorm';

@Injectable()
export class PutReservationUseCase {
  constructor(
    @InjectRepository(Reservation)
    private readonly reservationRepository: Repository<Reservation>,
  ) {}

  async execute(putReservationDto: PutReservationDto) {
    const {
      integrationReservationId,
      osaccessReservationId,
      rawOsaccessResponse,
    } = putReservationDto;

    const reservation = await this.reservationRepository.findOne({
      where: { id: putReservationDto.id },
    });
    if (!reservation) {
      throw new Error('Reservation not found');
    }

    if (integrationReservationId) {
      reservation.integrationReservationId = integrationReservationId;
    }
    if (osaccessReservationId) {
      reservation.osaccessReservationId = osaccessReservationId;
    }
    if (rawOsaccessResponse) {
      reservation.rawOsaccessResponse = rawOsaccessResponse;
    }

    await this.reservationRepository.save(reservation);

    return reservation;
  }
}
