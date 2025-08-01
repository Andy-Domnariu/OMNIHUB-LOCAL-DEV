import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    OnGatewayConnection,
    OnGatewayDisconnect,
    OnGatewayInit,
    MessageBody,
    ConnectedSocket
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { WebsocketsService, CardReadEvent } from './websockets.service';

@WebSocketGateway(5005, {
    cors: true,
    transports: ['websocket', 'polling']
})
export class WebsocketsGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer() server: Server;
    private logger: Logger = new Logger('WebsocketsGateway');

    // Almacenamiento del último UID recibido
    private lastReceivedUid: string = '';
    private lastRequestId: string = '';
    private connectedClients: Map<string, Socket> = new Map();

    // Mapa para almacenar los listeners por requestId
    private cardReadListeners = new Map<string, Function[]>();

    constructor(private readonly websocketsService: WebsocketsService) { }

    afterInit(server: Server) {
        this.logger.log('🚀 WebSocket Server Initialized en puerto 5005');
        console.log('=================================================');
        console.log('🚀 WEBSOCKET INICIADO EN PUERTO 5005');
        console.log('=================================================');

        // Configurar un manejador global para todos los eventos
        server.on('connection', (socket) => {
            socket.onAny((eventName, ...args) => {
                // Intentar procesar cualquier evento como posible lectura de tarjeta
                this.tryProcessCardRead(socket.id, eventName, args[0]);
            });
        });
    }

    handleConnection(client: Socket, ...args: any[]) {
        this.connectedClients.set(client.id, client);
        this.logger.log(`🔌 Cliente conectado: ${client.id}`);
        console.log('=================================================');
        console.log(`🔌 CLIENTE WEBSOCKET CONECTADO: ${client.id}`);
        console.log(`📊 Total de clientes conectados: ${this.connectedClients.size}`);
        console.log('=================================================');
    }

    handleDisconnect(client: Socket) {
        this.connectedClients.delete(client.id);
        this.logger.log(`❌ Cliente desconectado: ${client.id}`);
        console.log('=================================================');
        console.log(`❌ CLIENTE WEBSOCKET DESCONECTADO: ${client.id}`);
        console.log(`📊 Total de clientes conectados: ${this.connectedClients.size}`);
        console.log('=================================================');
    }

    @SubscribeMessage('message')
    handleMessage(@ConnectedSocket() client: Socket, @MessageBody() payload: any): void {
        this.logger.log(`📩 Mensaje recibido de ${client.id}: ${JSON.stringify(payload)}`);
        console.log('=================================================');
        console.log(`📩 MENSAJE WEBSOCKET RECIBIDO DE ${client.id}:`);
        console.log(payload);
        console.log('=================================================');
        this.server.emit('message', payload);
    }

    // Método para enviar el UID de la tarjeta
    sendCardUid(uid: string): void {
        this.logger.log(`📡 Enviando UID de tarjeta: ${uid}`);
        console.log('=================================================');
        console.log(`📡 ENVIANDO UID DE TARJETA POR WEBSOCKET: ${uid}`);
        console.log('=================================================');
        this.server.emit('cardUid', { uid });
    }

    // Método para solicitar la lectura de una tarjeta
    requestCardRead(requestId: string): boolean {
        this.lastRequestId = requestId;

        // Verificar si hay clientes conectados
        if (this.connectedClients.size === 0) {
            console.log('⚠️ No hay clientes conectados para recibir la solicitud de lectura de tarjeta');
            return false;
        }

        // Enviar la solicitud en múltiples formatos para asegurar compatibilidad
        this.server.emit('request_card_read', { requestId });
        this.server.emit('requestCardRead', { requestId });

        console.log(`Solicitud de lectura de tarjeta enviada con ID: ${requestId}`);
        console.log(`Clientes conectados: ${this.connectedClients.size}`);

        return true;
    }

    // Método para añadir un listener
    addCardReadListener(requestId: string, listener: Function): void {
        if (!this.cardReadListeners.has(requestId)) {
            this.cardReadListeners.set(requestId, []);
        }

        const listeners = this.cardReadListeners.get(requestId);
        if (listeners) {
            listeners.push(listener);
            console.log(`Listener añadido para requestId: ${requestId}. Total: ${listeners.length}`);
        }
    }

    // Método para eliminar un listener
    removeCardReadListener(requestId: string, listener: Function): void {
        if (this.cardReadListeners.has(requestId)) {
            const listeners = this.cardReadListeners.get(requestId);
            if (listeners) {
                const index = listeners.indexOf(listener);
                if (index !== -1) {
                    listeners.splice(index, 1);
                    console.log(`Listener eliminado para requestId: ${requestId}. Restantes: ${listeners.length}`);
                }

                if (listeners.length === 0) {
                    this.cardReadListeners.delete(requestId);
                    console.log(`No quedan listeners para requestId: ${requestId}. Eliminando entrada.`);
                }
            }
        }
    }

    // Método unificado para procesar cualquier evento como posible lectura de tarjeta
    private tryProcessCardRead(clientId: string, eventName: string, payload: any): void {
        // Log del evento recibido
        console.log(`Evento recibido: ${eventName} de cliente ${clientId}`);

        // Extraer uid y requestId del payload según el formato
        let uid: string | null = null;
        let requestId: string | null = null;

        // Procesar según el tipo de payload y el nombre del evento
        if (typeof payload === 'string') {
            // Si es un string, asumimos que es el uid
            uid = payload;
            requestId = this.lastRequestId;
        } else if (payload && typeof payload === 'object') {
            // Extraer uid según diferentes formatos posibles
            if (payload.uid) uid = payload.uid;
            else if (payload.cardData) uid = payload.cardData;
            else if (payload.data) uid = payload.data;

            // Extraer requestId
            requestId = payload.requestId || this.lastRequestId;
        }

        // Si encontramos un uid, procesarlo
        if (uid) {
            console.log('=================================================');
            console.log(`🔑 UID DETECTADO EN EVENTO ${eventName}: ${uid}`);
            console.log(`📝 RequestID: ${requestId || 'No disponible'}`);
            console.log('=================================================');

            // Guardar el UID recibido
            this.lastReceivedUid = uid;

            // Registrar el evento
            const cardReadEvent: CardReadEvent = {
                uid: uid,
                requestId: requestId || 'unknown',
                timestamp: Date.now(),
                clientId: clientId
            };

            this.websocketsService.registerCardRead(cardReadEvent);

            // Notificar a los listeners si hay un requestId
            if (requestId && this.cardReadListeners.has(requestId)) {
                const listeners = this.cardReadListeners.get(requestId);
                if (listeners) {
                    console.log(`🔔 Notificando a ${listeners.length} listeners para requestId: ${requestId}`);
                    for (const listener of listeners) {
                        listener(uid);
                    }
                    // Limpiar los listeners después de notificar
                    this.cardReadListeners.delete(requestId);
                    console.log(`✅ Listeners notificados y eliminados para requestId: ${requestId}`);
                }
            } else if (requestId) {
                console.log(`⚠️ No hay listeners registrados para requestId: ${requestId}`);
            }

            // Emitir el evento a todos los clientes
            this.server.emit('cardReadResult', { uid, requestId });
        }
    }

    // Mantener los manejadores específicos para compatibilidad
    @SubscribeMessage('cardRead')
    handleCardRead(@ConnectedSocket() client: Socket, @MessageBody() payload: any): void {
        // Este método ahora delega al método unificado
        this.tryProcessCardRead(client.id, 'cardRead', payload);
    }

    @SubscribeMessage('card_read_response')
    handleCardReadResponse(@ConnectedSocket() client: Socket, @MessageBody() payload: any): void {
        // Este método ahora delega al método unificado
        this.tryProcessCardRead(client.id, 'card_read_response', payload);
    }

    @SubscribeMessage('uid')
    handleUid(@ConnectedSocket() client: Socket, @MessageBody() payload: any): void {
        // Este método ahora delega al método unificado
        this.tryProcessCardRead(client.id, 'uid', payload);
    }

    // Método para obtener el último UID recibido
    getLastReceivedUid(): string {
        // Primero intentamos obtener del servicio
        const lastEvent = this.websocketsService.getLastCardRead();
        if (lastEvent && lastEvent.uid) {
            return lastEvent.uid;
        }
        // Si no hay nada en el servicio, devolvemos el valor almacenado localmente
        return this.lastReceivedUid;
    }

    // Método para obtener el último RequestID
    getLastRequestId(): string {
        return this.lastRequestId;
    }

    // Método para obtener el número de clientes conectados
    getConnectedClientsCount(): number {
        return this.connectedClients.size;
    }
}