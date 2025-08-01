import { Controller, Get, Query } from '@nestjs/common';
import { GetOSAdminClientListUseCase } from './get-osadmin-client-list.use-case';
import { GetOSAdminClientListDto } from './get-osadmin-client-list.dto';

@Controller('osadmin/clients')
export class GetOSAdminClientListController {
  constructor(
    private readonly getOSAdminClientListUseCase: GetOSAdminClientListUseCase,
  ) {}

  @Get()
  async getOSAdminClientList(
    @Query() getOSAdminClientListDto: GetOSAdminClientListDto,
  ): Promise<any> {
    return this.getOSAdminClientListUseCase.execute(getOSAdminClientListDto);
  }
}
