import { Controller, Post, Body } from '@nestjs/common';
import { PostOSAccessAuthLoginUseCase } from './post-osaccess-auth-login.use-case';
import { PostOSAccessAuthLoginDto } from './post-osaccess-auth-login.dto';

@Controller('osaccess/auth/login')
export class PostOSAccessAuthLoginController {
  constructor(
    private readonly postOSAccessAuthLoginUseCase: PostOSAccessAuthLoginUseCase,
  ) {}

  @Post()
  async postOSAccessAuthLogin(
    @Body() postOSAccessAuthLoginDto: PostOSAccessAuthLoginDto,
  ): Promise<any> {
    return this.postOSAccessAuthLoginUseCase.execute(postOSAccessAuthLoginDto);
  }
}
