import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Reservation } from './entities/reservation.entity';
import { ClientModule } from '../client/client.module';
import { PostReservationController } from './commands/post-reservation/post-reservation.controller';
import { GetReservationController } from './queries/get-reservation/get-reservation.controller';
import { PostReservationUseCase } from './commands/post-reservation/post-reservation.use-case';
import { GetReservationUseCase } from './queries/get-reservation/get-reservation.use-case';
import { GetReservationListUseCase } from './queries/get-reservation-list/get-reservation-list.use-case';
import { GetReservationListController } from './queries/get-reservation-list/get-reservation-list.controller';
import { PutReservationController } from './commands/put-reservation/put-reservation.controller';
import { PutReservationUseCase } from './commands/put-reservation/put-reservation.use-case';

@Module({
  imports: [TypeOrmModule.forFeature([Reservation]), ClientModule],
  controllers: [
    PostReservationController,
    GetReservationController,
    GetReservationListController,
    PutReservationController,
  ],
  providers: [
    PostReservationUseCase,
    GetReservationUseCase,
    GetReservationListUseCase,
    PutReservationUseCase,
  ],
  exports: [
    PostReservationUseCase,
    GetReservationUseCase,
    GetReservationListUseCase,
    PutReservationUseCase,
  ],
})
export class ReservationModule {}
