import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { GetReservationDto } from './get-reservation.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reservation } from '../../entities/reservation.entity';

@Injectable()
export class GetReservationUseCase {
  constructor(
    @InjectRepository(Reservation)
    private readonly reservationRepository: Repository<Reservation>,
  ) { }

  async execute(getReservationDto: GetReservationDto): Promise<Reservation> {
    try {
      //console.log('getReservationDto', getReservationDto);

      const {
        id,
        integrationName,
        integrationReservationId,
        osaccessReservationId,
      } = getReservationDto;

      if (!id && !integrationReservationId && !osaccessReservationId) {
        throw new BadRequestException('No identificator given.');
      }

      let reservation: Reservation | null = null;

      if (id) {
        reservation = await this.reservationRepository.findOne({
          where: { id: id },
        });
      }

      if (integrationName && integrationReservationId) {
        reservation = await this.reservationRepository.findOne({
          where: {
            integrationName: integrationName,
            integrationReservationId: integrationReservationId,
          },
        });
      }

      if (osaccessReservationId) {
        reservation = await this.reservationRepository.findOne({
          where: { osaccessReservationId: osaccessReservationId },
        });
      }

      if (!reservation) {
        throw new NotFoundException('Reservation not founded.');
      }

      return reservation;
    } catch (error) {
      throw error;
    }
  }
}


