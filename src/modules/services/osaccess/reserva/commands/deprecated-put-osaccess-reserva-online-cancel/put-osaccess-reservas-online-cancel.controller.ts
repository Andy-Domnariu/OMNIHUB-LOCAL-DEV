import { Controller, Put, Param, Body, ParseIntPipe } from '@nestjs/common';
import { PutOSAccessReservasOnlineCancelUseCase } from './put-osaccess-reservas-online-cancel.use-case';
import { PutOSAccessReservasOnlineCancelDto } from './put-osaccess-reservas-online-cancel.dto';

/**
 * Passcode and QR es para interfaz externa y no envia email necesariamente.
 * Ademas, automaticamente busca por codigo interfaz o id basado en el RoomNo.
 * Si se deja de DEFAULT commonAreasAndLifts entonces agrega automaticamente todas las areas comunes por defecto.
 * Devuelve el id de la reserva de OSAccess y los passcodes generados.
 */

@Controller()
export class PutOSAccessReservasOnlineCancelController {
  constructor(
    private readonly putOSAccessReservasOnlineCancelUseCase: PutOSAccessReservasOnlineCancelUseCase,
  ) {}

  @Put('osaccess/reservation/:reservationId/online-cancel')
  async PutOSAccessReservasOnlineCancel(
    @Param('reservationId', ParseIntPipe) reservationId: number,
    @Body()
    putOSAccessReservasOnlineCancelDto: PutOSAccessReservasOnlineCancelDto,
  ): Promise<any> {
    putOSAccessReservasOnlineCancelDto.reservationId = reservationId;
    return this.putOSAccessReservasOnlineCancelUseCase.execute(
      putOSAccessReservasOnlineCancelDto,
    );
  }
}

/*
curl --location --request PUT 'https://127.0.0.1:5000/osaccess/reservation/149/online-cancel' \
--header 'Content-Type: application/x-www-form-urlencoded' \
--data-urlencode 'instance=danielb5' \
--data-urlencode 'apikey=1234'
*/
