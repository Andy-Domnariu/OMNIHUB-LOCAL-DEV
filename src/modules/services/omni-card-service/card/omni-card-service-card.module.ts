import { Module } from '@nestjs/common';
import { PostOmniCardServiceCardGetUidController } from './commands/post-omni-card-service-card-get-uid/post-omni-card-service-card-get-uid.controller';
import { PostOmniCardServiceCardGetUidUseCase } from './commands/post-omni-card-service-card-get-uid/post-omni-card-service-card-get-uid.use-case';
import { WebsocketsModule } from 'src/modules/websockets/websockets.module';

@Module({
    imports: [WebsocketsModule],
    controllers: [PostOmniCardServiceCardGetUidController],
    providers: [PostOmniCardServiceCardGetUidUseCase],
    exports: [],
})
export class OmniCardServiceCardModule { }
