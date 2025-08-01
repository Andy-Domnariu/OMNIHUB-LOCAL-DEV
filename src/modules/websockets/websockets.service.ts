import { Injectable, Logger } from '@nestjs/common';
import { Subject, Observable } from 'rxjs';

export interface CardReadEvent {
    uid: string;
    requestId: string;
    timestamp: number;
    clientId: string;
}

@Injectable()
export class WebsocketsService {
    private cardReadSubject = new Subject<CardReadEvent>();
    private lastCardRead: CardReadEvent | null = null;
    private logger: Logger = new Logger('WebsocketsService');
    private cardReadHistory: CardReadEvent[] = [];

    // Método para registrar un nuevo evento de lectura de tarjeta
    registerCardRead(event: CardReadEvent): void {
        this.lastCardRead = event;
        this.cardReadSubject.next(event);
        this.cardReadHistory.push(event);

        // Limitar el historial a los últimos 10 eventos
        if (this.cardReadHistory.length > 10) {
            this.cardReadHistory.shift();
        }

        this.logger.log(`Nuevo evento de lectura de tarjeta: ${event.uid}`);
        console.log('=================================================');
        console.log('🔔 NUEVO EVENTO DE LECTURA DE TARJETA REGISTRADO');
        console.log(`🔑 UID: ${event.uid}`);
        console.log(`📝 RequestID: ${event.requestId}`);
        console.log(`👤 ClientID: ${event.clientId}`);
        console.log(`⏰ Timestamp: ${new Date(event.timestamp).toISOString()}`);
        console.log('=================================================');
    }

    // Método para obtener un Observable de eventos de lectura de tarjeta
    getCardReadEvents(): Observable<CardReadEvent> {
        return this.cardReadSubject.asObservable();
    }

    // Método para obtener el último evento de lectura de tarjeta
    getLastCardRead(): CardReadEvent | null {
        return this.lastCardRead;
    }

    // Método para obtener el historial de eventos de lectura de tarjeta
    getCardReadHistory(): CardReadEvent[] {
        return [...this.cardReadHistory];
    }

    // Método para limpiar el historial
    clearCardReadHistory(): void {
        this.cardReadHistory = [];
        console.log('Historial de lecturas de tarjeta limpiado');
    }
} 