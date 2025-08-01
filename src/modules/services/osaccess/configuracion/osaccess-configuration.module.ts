import { Module } from '@nestjs/common';
import { GetOSAccessConfigurationController } from './queries/get-osaccess-configuration/get-osaccess-configuration.controller';
import { GetOSAccessConfigurationUseCase } from './queries/get-osaccess-configuration/get-osaccess-configuration.use-case';

@Module({
  imports: [],
  controllers: [GetOSAccessConfigurationController],
  providers: [GetOSAccessConfigurationUseCase],
  exports: [GetOSAccessConfigurationUseCase],
})
export class OSAccessConfigurationModule {}
