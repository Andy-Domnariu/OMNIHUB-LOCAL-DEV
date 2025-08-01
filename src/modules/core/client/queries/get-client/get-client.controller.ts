import { Controller, Get, Param, Query } from '@nestjs/common';
import { GetClientUseCase } from './get-client.use-case';
import { GetClientDto } from './get-client.dto';

@Controller()
export class GetClientController {
  constructor(private readonly getClientUseCase: GetClientUseCase) {}

  @Get('clients/osadminId/:osadminId')
  async getClientByOsadminId(
    @Param('osadminId') osadminId: number,
    @Query() getClientDto: GetClientDto,
  ): Promise<any> {
    getClientDto.osadminId = osadminId;
    return await this.getClientUseCase.execute(getClientDto);
  }

  @Get('clients/integrationName/:integrationName/integrationId/:integrationId')
  async getClientByIntegrationName(
    @Param('integrationName') integrationName: string,
    @Param('integrationId') integrationId: string,
    @Query() getClientDto: GetClientDto,
  ): Promise<any> {
    getClientDto.integrationName = integrationName;
    getClientDto.integrationId = integrationId;
    return await this.getClientUseCase.execute(getClientDto);
  }
}
