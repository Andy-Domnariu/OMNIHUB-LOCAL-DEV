import { Controller, Post, Body } from '@nestjs/common';
import { PostSihotSAutenticateV003RequestDto } from './post-sihot-s-authenticate-v003-request.dto';
import { PostSihotSAutenticateV003RequestUseCase } from './post-sihot-s-authenticate-v003-request.use-case';

@Controller()
export class PostSihotSAutenticateV003RequestController {
  constructor(
    private readonly postSihotSAutenticateV003RequestUseCase: PostSihotSAutenticateV003RequestUseCase,
  ) {}

  @Post('sihot/web-services/s-authenticate-v003-request')
  async sihotWebhook(
    @Body()
    postSihotSAutenticateV003RequestDto: PostSihotSAutenticateV003RequestDto,
  ): Promise<any> {
    return this.postSihotSAutenticateV003RequestUseCase.execute(
      postSihotSAutenticateV003RequestDto,
    );
  }
}
