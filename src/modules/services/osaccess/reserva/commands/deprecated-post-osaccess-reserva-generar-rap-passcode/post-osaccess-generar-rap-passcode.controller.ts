import { Controller, Post, Body } from '@nestjs/common';
import { PostOSAccessGenerateRapPasscodeUseCase } from './post-osaccess-generar-rap-passcode.use-case';
import { PostOSAccessGenerateRapPasscodeDto } from './post-osaccess-generar-rap-passcode.dto';

/**
 * Passcode que se usa en el Generar Accesos del Checkin del Cliente Web.
 */

@Controller('osaccess/reservation/generar-rap-passcode')
export class PostOSAccessGenerateRapPasscodeController {
  constructor(
    private readonly postOSAccessGenerateRapPasscodeUseCase: PostOSAccessGenerateRapPasscodeUseCase,
  ) {}

  @Post()
  async postOSAccessGenerateRapPasscode(
    @Body()
    postOSAccessGenerateRapPasscodeDto: PostOSAccessGenerateRapPasscodeDto,
  ): Promise<any> {
    return this.postOSAccessGenerateRapPasscodeUseCase.execute(
      postOSAccessGenerateRapPasscodeDto,
    );
  }
}
