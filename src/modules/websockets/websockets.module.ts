import { Module } from '@nestjs/common';
import { WebsocketsGateway } from './websockets.gateway';
import { WebsocketsController } from './websockets.controller';
import { WebsocketsService } from './websockets.service';

@Module({
    providers: [WebsocketsGateway, WebsocketsService],
    controllers: [WebsocketsController],
    exports: [WebsocketsGateway, WebsocketsService],
})
export class WebsocketsModule { } 