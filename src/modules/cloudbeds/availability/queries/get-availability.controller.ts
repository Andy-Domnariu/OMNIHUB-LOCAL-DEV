import { Controller, Get, Query } from '@nestjs/common';
import { CloudbedsAvailabilityService } from '../../services/cloudbeds-availability.service';
import { GetAvailabilityDto } from './get-availability.dto';

@Controller('availability')
export class GetAvailabilityController {
   constructor(private readonly availabilityService: CloudbedsAvailabilityService) { }

   @Get()
   async getAvailability(@Query() query: GetAvailabilityDto): Promise<any> {
      return this.availabilityService.getAvailability(query);
   }
}
