import { Controller, Get, Query } from '@nestjs/common';
import { GetOSAdminClientByIntegrationUseCase } from './get-osadmin-client-by-integration.use-case';
import { GetOSAdminClientByIntegrationDto } from './get-osadmin-client-by-integration.dto';

@Controller('osadmin/clients/integration')
export class GetOSAdminClientByIntegrationController {
  constructor(
    private readonly getOSAdminClientByIntegrationUseCase: GetOSAdminClientByIntegrationUseCase,
  ) {}

  @Get()
  async getOSAdminClientByIntegration(
    @Query() getOSAdminClientByIntegrationDto: GetOSAdminClientByIntegrationDto,
  ): Promise<any> {
    return this.getOSAdminClientByIntegrationUseCase.execute(
      getOSAdminClientByIntegrationDto,
    );
  }
}
