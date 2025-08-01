import { Module } from '@nestjs/common';
import { GetOSAdminClientListController } from './queries/get-osadmin-client-list/get-osadmin-client-list.controller';
import { GetOSAdminClientListUseCase } from './queries/get-osadmin-client-list/get-osadmin-client-list.use-case';
import { GetOSAdminClientByIntegrationController } from './queries/get-osadmin-client-by-integration/get-osadmin-client-by-integration.controller';
import { GetOSAdminClientByIntegrationUseCase } from './queries/get-osadmin-client-by-integration/get-osadmin-client-by-integration.use-case';
import { OSAdminAuthModule } from '../auth/osadmin-auth.module';

@Module({
  imports: [OSAdminAuthModule],
  controllers: [
    GetOSAdminClientListController,
    GetOSAdminClientByIntegrationController,
  ],
  providers: [
    GetOSAdminClientListUseCase,
    GetOSAdminClientByIntegrationUseCase,
  ],
  exports: [GetOSAdminClientByIntegrationUseCase, GetOSAdminClientListUseCase],
})
export class OSAdminClientModule {}
