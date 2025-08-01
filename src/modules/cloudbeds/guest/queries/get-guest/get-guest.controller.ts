import { Controller, Get, Query } from '@nestjs/common';
import { GetGuestUseCase } from './get-guest.use-case';
import { GetGuestDto } from './get-guest.dto';

@Controller('guests')
export class GetGuestController {
   constructor(private readonly getGuestUseCase: GetGuestUseCase) { }

   @Get()
   async getGuest(@Query() getGuestDto: GetGuestDto): Promise<any> {
      return this.getGuestUseCase.execute(getGuestDto);
   }
}
