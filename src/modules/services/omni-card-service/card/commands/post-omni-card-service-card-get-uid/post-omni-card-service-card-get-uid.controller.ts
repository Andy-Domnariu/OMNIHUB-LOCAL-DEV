import { Controller, Post, Body } from '@nestjs/common';
import { PostOmniCardServiceCardGetUidUseCase } from './post-omni-card-service-card-get-uid.use-case';
import { WebsocketsGateway } from 'src/modules/websockets/websockets.gateway';

@Controller('api/card/getUid')
export class PostOmniCardServiceCardGetUidController {
    constructor(
        private readonly postOmniCardServiceCardGetUidUseCase: PostOmniCardServiceCardGetUidUseCase,
        private readonly websocketsGateway: WebsocketsGateway,
    ) { }

    @Post()
    async OmniCardServiceCard(
        @Body() postOmniCardServiceCardGetUidDto: any,
    ): Promise<any> {
        const result = await this.postOmniCardServiceCardGetUidUseCase.execute(postOmniCardServiceCardGetUidDto);

        // Enviar el UID a través de WebSockets
        if (postOmniCardServiceCardGetUidDto.uid) {
            this.websocketsGateway.sendCardUid(postOmniCardServiceCardGetUidDto.uid);
        }

        return result;
    }
}