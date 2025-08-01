import { Module } from '@nestjs/common';
import { PutOSAccessReservaMarcarGrabadaUseCase } from './commands/put-osaccess-reserva-marcar-grabada/put-osaccess-reserva-marcar-grabada.use-case';

@Module({
   imports: [],
   controllers: [],
   providers: [PutOSAccessReservaMarcarGrabadaUseCase],
   exports: [PutOSAccessReservaMarcarGrabadaUseCase],
})
export class OSAccessMarcarGrabadaModule { }
