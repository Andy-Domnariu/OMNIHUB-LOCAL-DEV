import { Module } from '@nestjs/common';
import { PostOSAccessAuthLoginController } from './commands/post-osaccess-auth-login/post-osaccess-auth-login.controller';
import { PostOSAccessAuthLoginUseCase } from './commands/post-osaccess-auth-login/post-osaccess-auth-login.use-case';

@Module({
  imports: [],
  controllers: [PostOSAccessAuthLoginController],
  providers: [PostOSAccessAuthLoginUseCase],
  exports: [PostOSAccessAuthLoginUseCase],
})
export class OSAccessAuthModule {}
