import { Module } from '@nestjs/common';
import { PostOSAdminAuthLoginController } from './commands/post-osadmin-auth-login/post-osadmin-auth-login.controller';
import { PostOSAdminAuthLoginUseCase } from './commands/post-osadmin-auth-login/post-osadmin-auth-login.use-case';

@Module({
  imports: [],
  controllers: [PostOSAdminAuthLoginController],
  providers: [PostOSAdminAuthLoginUseCase],
  exports: [PostOSAdminAuthLoginUseCase],
})
export class OSAdminAuthModule {}
