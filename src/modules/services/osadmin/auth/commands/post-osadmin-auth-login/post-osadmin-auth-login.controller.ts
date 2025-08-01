import { Controller, Post, Body } from '@nestjs/common';
import { PostOSAdminAuthLoginUseCase } from './post-osadmin-auth-login.use-case';
import { PostOSAdminAuthLoginDto } from './post-osadmin-auth-login.dto';

@Controller('osadmin/auth/login')
export class PostOSAdminAuthLoginController {
  constructor(
    private readonly postOSAdminAuthLoginUseCase: PostOSAdminAuthLoginUseCase,
  ) {}

  @Post()
  async postOSAdminAuthLogin(
    @Body() postOSAdminAuthLoginDto: any,
  ): Promise<any> {
    return this.postOSAdminAuthLoginUseCase.execute(postOSAdminAuthLoginDto);
  }
}
