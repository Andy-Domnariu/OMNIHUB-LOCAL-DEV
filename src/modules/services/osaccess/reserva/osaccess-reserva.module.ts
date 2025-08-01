import { Module } from '@nestjs/common';
import { PostOSAccessGenerateRapPasscodeController } from './commands/deprecated-post-osaccess-reserva-generar-rap-passcode/post-osaccess-generar-rap-passcode.controller';
import { PostOSAccessGenerateRapPasscodeUseCase } from './commands/deprecated-post-osaccess-reserva-generar-rap-passcode/post-osaccess-generar-rap-passcode.use-case';
import { WebsocketsModule } from 'src/modules/websockets/websockets.module';
import { PostOSAccessReservasGenerateRapPasscodeAndQRController } from './commands/deprecated-post-osaccess-reserva-generate-rap-passcode-and-qr/post-osaccess-reservas-generate-rap-passcode-and-qr.controller';
import { PostOSAccessReservasGenerateRapPasscodeAndQRUseCase } from './commands/deprecated-post-osaccess-reserva-generate-rap-passcode-and-qr/post-osaccess-reservas-generate-rap-passcode-and-qr.use-case';
import { PutOSAccessReservasOnlineCancelController } from './commands/deprecated-put-osaccess-reserva-online-cancel/put-osaccess-reservas-online-cancel.controller';
import { PutOSAccessReservasOnlineCancelUseCase } from './commands/deprecated-put-osaccess-reserva-online-cancel/put-osaccess-reservas-online-cancel.use-case';
import { GetOSAccessReservaController } from './queries/get-reserva/get-osaccess-reserva.controller';
import { GetOSAccessReservaUseCase } from './queries/get-reserva/get-osaccess-reserva.use-case';
import { PutOSAccessReservaPrototypeDesactivarController } from './commands/put-osaccess-reserva-prototype-desactivar/put-osaccess-reserva-prototype-desactivar.controller';
import { PutOSAccessReservaPrototypeDesactivarUseCase } from './commands/put-osaccess-reserva-prototype-desactivar/put-osaccess-reserva-prototype-desactivar.use-case';
import { PostOSAccessReservaController } from './commands/post-osaccess-reserva/post-osaccess-reserva.controller';
import { PostOSAccessReservaUseCase } from './commands/post-osaccess-reserva/post-osaccess-reserva.use-case';
import { PostOSAccessReservaPrototypeGenerarRapPasscodeController } from './commands/post-osaccess-reserva-prototype-generar-rap-passcode/post-osaccess-reserva-prototype-generar-rap-passcode.controller';
import { PostOSAccessReservaPrototypeGenerarRapPasscodeUseCase } from './commands/post-osaccess-reserva-prototype-generar-rap-passcode/post-osaccess-reserva-prototype-generar-rap-passcode.use-case';

@Module({
  imports: [WebsocketsModule],
  controllers: [
    PostOSAccessGenerateRapPasscodeController, // Deprecated
    PostOSAccessReservasGenerateRapPasscodeAndQRController, // Deprecated
    PutOSAccessReservasOnlineCancelController, // Deprecated
    PostOSAccessReservaController,
    GetOSAccessReservaController,
    PutOSAccessReservaPrototypeDesactivarController,
    PostOSAccessReservaPrototypeGenerarRapPasscodeController,
  ],
  providers: [
    PostOSAccessGenerateRapPasscodeUseCase, // Deprecated
    PostOSAccessReservasGenerateRapPasscodeAndQRUseCase, // Deprecated
    PutOSAccessReservasOnlineCancelUseCase, // Deprecated
    PostOSAccessReservaUseCase,
    GetOSAccessReservaUseCase,
    PutOSAccessReservaPrototypeDesactivarUseCase,
    PostOSAccessReservaPrototypeGenerarRapPasscodeUseCase,
  ],
  exports: [
    PostOSAccessGenerateRapPasscodeUseCase, // Deprecated
    PostOSAccessReservasGenerateRapPasscodeAndQRUseCase, // Deprecated
    PutOSAccessReservasOnlineCancelUseCase, // Deprecated
    PostOSAccessReservaUseCase,
    GetOSAccessReservaUseCase,
    PutOSAccessReservaPrototypeDesactivarUseCase,
    PostOSAccessReservaPrototypeGenerarRapPasscodeUseCase,
  ],
})
export class OSAccessReservaModule {}
