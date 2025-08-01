import { Controller, Logger, Post, Body } from "@nestjs/common";
import { HandleCloudbedsReservationCreatedUseCase } from "./handle-cloudbeds-reservation-created.use-case";

@Controller()
export class HandleCloudbedsReservationCreatedController {
   private readonly logger = new Logger(HandleCloudbedsReservationCreatedController.name);

   constructor(
      private readonly handleCloudbedsReservationCreatedUseCase: HandleCloudbedsReservationCreatedUseCase
   ) { }

   @Post('cloudbeds/webhook/reservation-created')
   async handle(@Body() payload: any) {
      await this.handleCloudbedsReservationCreatedUseCase.execute(payload);
      return { success: true };
   }
}