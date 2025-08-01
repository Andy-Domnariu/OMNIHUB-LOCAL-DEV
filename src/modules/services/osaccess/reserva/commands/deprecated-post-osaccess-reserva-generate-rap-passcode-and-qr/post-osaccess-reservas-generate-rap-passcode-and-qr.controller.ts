import { Controller, Post, Body } from '@nestjs/common';
import { PostOSAccessReservasGenerateRapPasscodeAndQRUseCase } from './post-osaccess-reservas-generate-rap-passcode-and-qr.use-case';
import { PostOSAccessReservasGenerateRapPasscodeAndQRDto } from './post-osaccess-reservas-generate-rap-passcode-and-qr.dto';

/**
 * Passcode and QR es para interfaz externa y no envia email necesariamente.
 * Ademas, automaticamente busca por codigo interfaz o id basado en el RoomNo.
 * Si se deja de DEFAULT commonAreasAndLifts entonces agrega automaticamente todas las areas comunes por defecto.
 * Devuelve el id de la reserva de OSAccess y los passcodes generados.
 */

@Controller()
export class PostOSAccessReservasGenerateRapPasscodeAndQRController {
  constructor(
    private readonly postOSAccessReservasGenerateRapPasscodeAndQRUseCase: PostOSAccessReservasGenerateRapPasscodeAndQRUseCase,
  ) {}

  @Post('osaccess/reservation/generate-rap-passcode-and-qr')
  async postOSAccessGenerateRapPasscodeAndQR(
    @Body()
    postOSAccessReservasGenerateRapPasscodeAndQRDto: PostOSAccessReservasGenerateRapPasscodeAndQRDto,
  ): Promise<any> {
    return this.postOSAccessReservasGenerateRapPasscodeAndQRUseCase.execute(
      postOSAccessReservasGenerateRapPasscodeAndQRDto,
    );
  }
}

/*
curl --location 'https://127.0.0.1:5000/osaccess/reservation/generate-rap-passcode-and-qr' \
--header 'Content-Type: application/x-www-form-urlencoded' \
--data-urlencode 'instance=danielb5' \
--data-urlencode 'apikey=1234' \
--data-urlencode 'roomNo=0202' \
--data-urlencode 'dateTimeCheckin=2025-04-01T08:00:00.000Z' \
--data-urlencode 'dateTimeCheckout=2025-06-01T08:00:00.000Z'
*/
