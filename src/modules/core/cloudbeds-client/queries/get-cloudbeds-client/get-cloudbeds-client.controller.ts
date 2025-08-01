import { Controller, Get, Param, Query } from '@nestjs/common';
import { GetCloudbedsClientUseCase } from './get-cloudbeds-client.use-case';
import { GetCloudbedsClientDto } from './get-cloudbeds-client.dto';

@Controller()
export class GetCloudbedsClientController {
  constructor(private readonly getCloudbedsClientUseCase: GetCloudbedsClientUseCase) { }

  @Get('cloudbeds-clients/osaccessSubdomain/:osaccessSubdomain')
  async getCloudbedsClientByOsaccessSubdomain(
    @Param('osaccessSubdomain') osaccessSubdomain: string,
    @Query() getCloudbedsClientDto: GetCloudbedsClientDto,
  ): Promise<any> {
    getCloudbedsClientDto.osaccessSubdomain = osaccessSubdomain;
    return await this.getCloudbedsClientUseCase.execute(getCloudbedsClientDto);
  }

  @Get('cloudbeds-clients/cloudbedsPropertyId/:cloudbedsPropertyId')
  async getCloudbedsClientByCloudbedsPropertyId(
    @Param('cloudbedsPropertyId') cloudbedsPropertyId: string,
    @Query() getCloudbedsClientDto: GetCloudbedsClientDto,
  ): Promise<any> {
    getCloudbedsClientDto.cloudbedsPropertyId = cloudbedsPropertyId;
    return await this.getCloudbedsClientUseCase.execute(getCloudbedsClientDto);
  }
}
