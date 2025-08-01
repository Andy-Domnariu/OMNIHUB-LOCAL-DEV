import { Injectable, NotFoundException } from '@nestjs/common';
import { PostReservationDto } from './post-reservation.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reservation } from '../../entities/reservation.entity';
import { GetClientUseCase } from 'src/modules/core/client/queries/get-client/get-client.use-case';
import { Client } from 'src/modules/core/client/entities/client.entity';

@Injectable()
export class PostReservationUseCase {
  constructor(
    @InjectRepository(Reservation)
    private readonly ReservationRepository: Repository<Reservation>,
    private readonly getClientUseCase: GetClientUseCase,
  ) {}

  async execute(postReservationDto: PostReservationDto): Promise<any> {
    try {
      const {
        clientId,
        integrationReservationId,
        osaccessReservationId,
        rawOsaccessResponse,
        extra,
      } = postReservationDto;

      let client: Client | null = null;

      client = await this.getClientUseCase.execute({ id: clientId });

      if (!client) {
        throw new NotFoundException('Client not found.');
      }

      // Aqui creamos un modelo temporal.
      const modelReservation =
        this.ReservationRepository.create(postReservationDto);

      modelReservation.client = client;
      modelReservation.integrationName = client.integrationName;

      // Aqui se guarda en la base de datos el modelo temporal.
      const savedReservation =
        await this.ReservationRepository.save(modelReservation);

      return savedReservation;
    } catch (error) {
      throw error;
    }
  }
}
