import { Module } from '@nestjs/common';
import { OSAdminModule } from './osadmin/osadmin.module';
import { OSAccessModule } from './osaccess/osaccess.module';
import { OmniCardServiceModule } from './omni-card-service/omni-card-service.module';

@Module({
  imports: [OSAdminModule, OSAccessModule, OmniCardServiceModule],
  controllers: [],
  providers: [OSAdminModule, OSAccessModule],
  exports: [OmniCardServiceModule]
})
export class ServicesModule {}
