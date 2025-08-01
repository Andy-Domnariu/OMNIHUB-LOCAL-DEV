import { Controller, Post, Body } from '@nestjs/common';
import { PostSihotSPersonRoompinAssignV001RequestUseCase } from './post-sihot-s-person-roompin-assign-v001-request.use-case';
import { PostSihotSPersonRoompinAssignV001RequestDto } from './post-sihot-s-person-roompin-assign-v001-request.dto';

@Controller()
export class PostSihotSPersonRoompinAssignV001RequestController {
  constructor(
    private readonly postSihotSPersonRoompinAssignV001RequestUseCase: PostSihotSPersonRoompinAssignV001RequestUseCase,
  ) {}

  @Post('sihot/web-services/s-person-roompin-asign-v001-request')
  async sihotWebhook(
    @Body()
    postSihotSPersonRoompinAssignV001RequestDto: PostSihotSPersonRoompinAssignV001RequestDto,
  ): Promise<any> {
    return this.postSihotSPersonRoompinAssignV001RequestUseCase.execute(
      postSihotSPersonRoompinAssignV001RequestDto,
    );
  }
}
