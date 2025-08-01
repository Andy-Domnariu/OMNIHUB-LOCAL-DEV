import { Controller, Get, Post, Body, Query, Delete } from '@nestjs/common';
import { WebsocketsGateway } from './websockets.gateway';
import { WebsocketsService, CardReadEvent } from './websockets.service';

@Controller('websocket-test')
export class WebsocketsController {
    constructor(
        private readonly websocketsGateway: WebsocketsGateway,
        private readonly websocketsService: WebsocketsService
    ) { }

    @Get('send')
    testWebSocket(): string {
        const testMessage = 'Mensaje de prueba: ' + new Date().toISOString();
        console.log('Enviando mensaje de prueba por WebSocket:', testMessage);
        this.websocketsGateway.server.emit('message', { text: testMessage });
        return 'Mensaje enviado por WebSocket: ' + testMessage;
    }

    @Post('send-uid')
    sendUid(@Body() body: { uid: string }): string {
        console.log('Enviando UID por WebSocket:', body.uid);
        this.websocketsGateway.sendCardUid(body.uid);

        // También registramos este UID manualmente
        const cardReadEvent: CardReadEvent = {
            uid: body.uid,
            requestId: 'manual-' + new Date().getTime(),
            timestamp: Date.now(),
            clientId: 'api-request'
        };
        this.websocketsService.registerCardRead(cardReadEvent);

        return 'UID enviado por WebSocket: ' + body.uid;
    }

    @Get('request-card-read')
    requestCardRead(@Query('requestId') requestId?: string): string {
        const id = requestId || new Date().getTime().toString();
        console.log('Solicitando lectura de tarjeta. RequestID:', id);
        this.websocketsGateway.requestCardRead(id);
        return `Solicitud de lectura de tarjeta enviada. RequestID: ${id}`;
    }

    @Get('last-uid')
    getLastUid(): { uid: string, requestId: string, timestamp: string } {
        const lastEvent = this.websocketsService.getLastCardRead();
        const uid = lastEvent?.uid || this.websocketsGateway.getLastReceivedUid() || 'Ninguno';
        const requestId = lastEvent?.requestId || this.websocketsGateway.getLastRequestId() || 'Ninguno';

        return {
            uid,
            requestId,
            timestamp: new Date().toISOString()
        };
    }

    @Get('card-history')
    getCardHistory(): CardReadEvent[] {
        return this.websocketsService.getCardReadHistory();
    }

    @Delete('card-history')
    clearCardHistory(): { message: string } {
        this.websocketsService.clearCardReadHistory();
        return { message: 'Historial de lecturas de tarjeta limpiado' };
    }

    @Post('register-uid')
    registerUidManually(@Body() body: { uid: string }): { message: string, event: CardReadEvent } {
        const cardReadEvent: CardReadEvent = {
            uid: body.uid,
            requestId: 'manual-' + new Date().getTime(),
            timestamp: Date.now(),
            clientId: 'manual-registration'
        };

        this.websocketsService.registerCardRead(cardReadEvent);

        return {
            message: `UID ${body.uid} registrado manualmente`,
            event: cardReadEvent
        };
    }
} 