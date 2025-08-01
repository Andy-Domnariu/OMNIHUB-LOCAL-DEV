import { Controller, Get, Query } from '@nestjs/common';
import { GetOSAccessConfigurationUseCase } from './get-osaccess-configuration.use-case';
import { GetOSAccessConfigurationDto } from './get-osaccess-configuration.dto';

@Controller('osaccess/configuration')
export class GetOSAccessConfigurationController {
  constructor(
    private readonly getOSAccessConfigurationUseCase: GetOSAccessConfigurationUseCase,
  ) {}

  @Get()
  async getOSAccessConfiguration(
    @Query() getOSAccessConfigurationDto: GetOSAccessConfigurationDto,
  ): Promise<any> {
    return this.getOSAccessConfigurationUseCase.execute(
      getOSAccessConfigurationDto,
    );
  }
}
