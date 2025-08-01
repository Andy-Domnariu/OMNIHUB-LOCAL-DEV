import {
   Controller,
   Post,
   Body,
   HttpCode,
   HttpStatus,
} from '@nestjs/common';
import { CloudbedsReservationService } from '../../../services/cloudbeds-reservation.service';
import { PostReservationDto } from './post-reservation.dto';

@Controller('cloudbeds/reservation')
export class PostReservationController {
   constructor(
      private readonly reservationService: CloudbedsReservationService,
   ) { }

   /**
    * Endpoint:
    * POST /cloudbeds/reservation
    * Body: PostReservationDto
    * Responde 201 CREATED con la reserva mapeada a Cloudbeds.
    */
   @Post()
   @HttpCode(HttpStatus.CREATED)
   async createReservation(
      @Body() dto: PostReservationDto,
   ): Promise<any> {
      return this.reservationService.createReservation(dto);
   }
}
