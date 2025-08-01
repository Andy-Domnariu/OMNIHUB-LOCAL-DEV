import { Controller, Post, Body } from '@nestjs/common';
import { PostClientUseCase } from './post-client.use-case';
import { PostClientDto } from './post-client.dto';

@Controller()
export class PostClientController {
  constructor(private readonly postClientUseCase: PostClientUseCase) {}

  @Post('clients')
  async postClient(@Body() postClientDto: PostClientDto): Promise<any> {
    //console.log('postClientDto', postClientDto);
    return await this.postClientUseCase.execute(postClientDto);
  }
}

/*
curl --location 'https://127.0.0.1:5000/clients' \
--header 'Content-Type: application/x-www-form-urlencoded' \
--data-urlencode 'osadminId=10' \
--data-urlencode 'instanceId=danielb5' \
--data-urlencode 'osaccessApiKey=1234' \
--data-urlencode 'integrationName=sihot' \
--data-urlencode 'integrationId=1'
*/
