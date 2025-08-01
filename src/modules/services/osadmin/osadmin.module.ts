import { Module } from '@nestjs/common';
import { OSAdminClientModule } from './client/osadmin-client.module';
import { OSAdminAuthModule } from './auth/osadmin-auth.module';

@Module({
  imports: [OSAdminAuthModule, OSAdminClientModule],
  controllers: [],
  providers: [],
  exports: [OSAdminAuthModule, OSAdminClientModule],
})
export class OSAdminModule {}
