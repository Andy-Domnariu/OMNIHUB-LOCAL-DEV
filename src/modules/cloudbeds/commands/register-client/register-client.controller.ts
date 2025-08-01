import { Controller, Post, Body } from '@nestjs/common';
import { RegisterClientDto } from './register-client.dto';
import { RegisterClientUseCase } from './register-client.use-case';

@Controller()
export class RegisterClientController {
  constructor(
    private readonly registerClientUseCase: RegisterClientUseCase,
  ) {}

  @Post('cloudbeds/register-client')
  async registerClient(
    @Body() registerClientDto: RegisterClientDto,
  ): Promise<any> {
    return this.registerClientUseCase.execute(registerClientDto);
  }
}