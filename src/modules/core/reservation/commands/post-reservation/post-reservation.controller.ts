import { Controller, Post, Body } from '@nestjs/common';
import { PostReservationUseCase } from './post-reservation.use-case';
import { PostReservationDto } from './post-reservation.dto';

@Controller()
export class PostReservationController {
  constructor(
    private readonly postReservationUseCase: PostReservationUseCase,
  ) {}

  @Post('reservations')
  async postReservation(
    @Body() postReservationDto: PostReservationDto,
  ): Promise<any> {
    //console.log('postReservationDto', postReservationDto);
    return await this.postReservationUseCase.execute(postReservationDto);
  }
}
