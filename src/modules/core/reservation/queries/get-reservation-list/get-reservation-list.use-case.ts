import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Reservation } from '../../entities/reservation.entity';
import { GetReservationListDto } from './get-reservation-list.dto';

@Injectable()
export class GetReservationListUseCase {

    constructor(
        @InjectRepository(Reservation)
        private readonly reservationRepository: Repository<Reservation>
    ) { }

    async execute(getReservationListDto: GetReservationListDto) {
        const { ids, integrationName, integrationReservationId, osaccessReservationIds } = getReservationListDto;

        if (!ids && !integrationName && !integrationReservationId && !osaccessReservationIds) {
            throw new BadRequestException('At least one filter must be provided');
        }

        return this.reservationRepository.find({
            where: {
                id: ids ? In(ids) : undefined,
                integrationName: integrationName,
                integrationReservationId: integrationReservationId,
                osaccessReservationId: osaccessReservationIds ? In(osaccessReservationIds) : undefined
            }
        });
    }
}
