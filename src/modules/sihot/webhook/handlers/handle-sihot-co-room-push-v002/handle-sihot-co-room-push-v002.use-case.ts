import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Client } from 'src/modules/core/client/entities/client.entity';
import { GetClientUseCase } from 'src/modules/core/client/queries/get-client/get-client.use-case';
import { GetReservationListUseCase } from 'src/modules/core/reservation/queries/get-reservation-list/get-reservation-list.use-case';
import { GetOSAdminClientByIntegrationUseCase } from 'src/modules/services/osadmin/client/queries/get-osadmin-client-by-integration/get-osadmin-client-by-integration.use-case';
import { PostSihotSAutenticateV003RequestUseCase } from 'src/modules/sihot/commands/post-sihot-s-authenticate-v003-request/post-sihot-s-authenticate-v003-request.use-case';
import { PostSihotSNotificationConfirmV001RequestUseCase } from 'src/modules/sihot/commands/post-sihot-s-notification-confirm-v001-request/post-sihot-s-notification-confirm-v001-request.use-case';
import { PostSihotSPersonRoompinAssignV001RequestUseCase } from 'src/modules/sihot/commands/post-sihot-s-person-roompin-assign-v001-request/post-sihot-s-person-roompin-assign-v001-request.use-case';
import { PostSihotSNotificationErrorSetV001RequestUseCase } from 'src/modules/sihot/commands/post-sihot-s-notification-error-set-v001-request/post-sihot-s-notification-error-set-v001-request.use-case';
import { SihotFieldValidator } from 'src/modules/sihot/utils/sihot-field-validator';
import { PutOSAccessReservaPrototypeDesactivarUseCase } from 'src/modules/services/osaccess/reserva/commands/put-osaccess-reserva-prototype-desactivar/put-osaccess-reserva-prototype-desactivar.use-case';

/**
 * Interface for the parsed notification data
 */
interface SihotCORoomPushNotificationDto {
  taskId: string;
  hotelId: string;
  personObjectId: string;
  reservationObjectId: string;
  datefrom: string;
  dateto: string;
  room: string;
}

/**
 * Interface for the SIHOT notification structure
 */
export interface HandleSihotCORoomPushV002Dto {
  AUTOTASK: {
    'TASK-OBJID': string;
    ROOM: {
      hotel: string;
      'PERSON-OBJID': string;
      datefrom: string;
      dateto: string;
      ROOMBOOKING: {
        ROOMDETAILS: {
          room: string;
        };
      };
      RESERVATION: {
        'RESERVATION-OBJID': string;
      };
    };
  };
}

@Injectable()
export class HandleSihotCoRoomPushV002UseCase {
  private readonly logger = new Logger(HandleSihotCoRoomPushV002UseCase.name);

  constructor(
    private readonly getClientUseCase: GetClientUseCase,
    private readonly getOSAdminClientByIntegrationUseCase: GetOSAdminClientByIntegrationUseCase,
    private readonly getReservationListUseCase: GetReservationListUseCase,
    private readonly putOSAccessReservaPrototypeDesactivarUseCase: PutOSAccessReservaPrototypeDesactivarUseCase,
    private readonly postSihotSAutenticateV003RequestUseCase: PostSihotSAutenticateV003RequestUseCase,
    private readonly postSihotSPersonRoompinAssignV001RequestUseCase: PostSihotSPersonRoompinAssignV001RequestUseCase,
    private readonly postSihotSNotificationConfirmV001RequestUseCase: PostSihotSNotificationConfirmV001RequestUseCase,
    private readonly postSihotSNotificationErrorSetV001RequestUseCase: PostSihotSNotificationErrorSetV001RequestUseCase,
  ) {}

  /**
   * Handles the CO Room Push notification from SIHOT
   * @param notification - The notification data from SIHOT
   * @returns Promise that resolves when the notification is processed
   */
  async execute(notification: HandleSihotCORoomPushV002Dto): Promise<void> {
    this.logger.debug('Processing SIHOT CO Room Push notification');
    let client: Client | null = null;

    try {
      const notificationDto = this.parseNotification(notification);
      this.logger.debug(
        `Parsed notification DTO: ${JSON.stringify(notificationDto)}`,
      );

      client = await this.getClient(notificationDto.hotelId);
      await this.handleDelete(client, notificationDto);
    } catch (error) {
      this.logger.error('Error processing SIHOT notification', error);
      if (client) {
        await this.notifySihotError(
          client,
          notification.AUTOTASK['TASK-OBJID'],
          error.message,
        );
      }
    }
  }

  /**
   * Parses the notification data into a structured DTO
   */
  private parseNotification(
    notification: HandleSihotCORoomPushV002Dto,
  ): SihotCORoomPushNotificationDto {
    const { AUTOTASK } = notification;
    const { ROOM } = AUTOTASK;
    const { RESERVATION } = ROOM;

    return {
      taskId: SihotFieldValidator.validateField(
        AUTOTASK['TASK-OBJID'],
        'TASK-OBJID',
      ),
      hotelId: SihotFieldValidator.validateField(ROOM?.hotel, 'ROOM.hotel'),
      personObjectId: SihotFieldValidator.validateField(
        ROOM?.['PERSON-OBJID'],
        'ROOM.PERSON-OBJID',
      ),
      reservationObjectId: SihotFieldValidator.validateField(
        RESERVATION?.['RESERVATION-OBJID'],
        'RESERVATION.RESERVATION-OBJID',
      ),
      datefrom: SihotFieldValidator.validateField(
        ROOM?.datefrom,
        'ROOM.datefrom',
      ),
      dateto: SihotFieldValidator.validateField(ROOM?.dateto, 'ROOM.dateto'),
      room: SihotFieldValidator.validateField(
        ROOM?.ROOMBOOKING.ROOMDETAILS.room,
        'ROOMDETAILS.room',
      ),
    };
  }

  /**
   * Gets or creates a client for the given hotel ID
   */
  private async getClient(hotelId: string): Promise<Client> {
    let client = await this.getClientUseCase.execute({
      integrationName: 'sihot',
      integrationId: hotelId,
    });

    if (!client) {
      this.logger.debug(
        'Client not found in local database. Searching in OSAdmin...',
      );

      const osadminClient =
        await this.getOSAdminClientByIntegrationUseCase.execute({
          integrationId: `sihot_${hotelId}`,
        });

      if (!osadminClient) {
        this.logger.error('Sihot Hotel not found in OSAdmin clients');
        throw new NotFoundException('Sihot Hotel not found in OSAdmin clients');
      }

      this.logger.debug(
        `Found client in OSAdmin: ${JSON.stringify(osadminClient)}`,
      );
      // TODO: Implement client creation in Omnihub if needed
    }

    return client;
  }

  /**
   * Gets the reservations from the database
   */
  private async getReservations(reservationObjectId: string) {
    const reservations = await this.getReservationListUseCase.execute({
      integrationName: 'sihot',
      integrationReservationId: reservationObjectId,
    });

    if (!reservations || reservations.length === 0) {
      throw new NotFoundException('Sihot KeyCard Reservations not found');
    }

    return reservations;
  }

  /**
   * Handles the delete keycard operation
   */
  private async handleDelete(
    client: Client,
    notificationDto: SihotCORoomPushNotificationDto,
  ): Promise<void> {
    try {
      const reservations = await this.getReservations(
        notificationDto.reservationObjectId,
      );

      // Cancel all reservations found
      for (const reservation of reservations) {
        await this.cancelOSAccessReservation(
          client,
          reservation.osaccessReservationId,
        );
      }
    } catch (error) {
      this.logger.debug('Handling delete keycard operation', error);
    }

    await this.notifySihot(client, notificationDto);
  }

  /**
   * Cancels the reservation in OS Access
   */
  private async cancelOSAccessReservation(
    client: Client,
    osaccessReservationId: number,
  ): Promise<void> {
    try {
      await this.putOSAccessReservaPrototypeDesactivarUseCase.execute({
        instance: client.instanceId,
        apikey: client.osaccessApiKey,
        id: osaccessReservationId,
      });
      this.logger.debug('Successfully cancelled reservation in OS Access');
    } catch (error) {
      this.logger.error('Failed to cancel reservation in OS Access', error);
      throw error;
    }
  }

  /**
   * Notifies SIHOT about the room checkout status
   */
  private async notifySihot(
    client: Client,
    notificationDto: SihotCORoomPushNotificationDto,
  ): Promise<void> {
    try {
      const securityId = await this.authenticateWithSihot(client);

      const pinCleared = await this.clearPinCode(securityId, notificationDto);
      if (!pinCleared) {
        await this.notifySihotError(
          client,
          notificationDto.taskId,
          'Failed to clear PIN code',
        );
        return;
      }

      const confirmed = await this.confirmNotification(
        securityId,
        notificationDto.taskId,
      );
      if (!confirmed) {
        await this.notifySihotError(
          client,
          notificationDto.taskId,
          'Failed to confirm notification',
        );
        return;
      }
    } catch (error) {
      this.logger.error('Error notifying SIHOT', error);
      await this.notifySihotError(
        client,
        notificationDto.taskId,
        error.message,
      );
    }
  }

  /**
   * Authenticates with SIHOT and returns the security ID
   */
  private async authenticateWithSihot(client: Client): Promise<string> {
    const result = await this.postSihotSAutenticateV003RequestUseCase.execute({
      hotel: client.integrationId,
      user: client.integrationUser,
      password: client.integrationPassword,
      product: client.integrationProduct,
    });

    return result.securityId;
  }

  /**
   * Clears the PIN code for the person in SIHOT
   */
  private async clearPinCode(
    securityId: string,
    notificationDto: SihotCORoomPushNotificationDto,
  ): Promise<boolean> {
    try {
      await this.postSihotSPersonRoompinAssignV001RequestUseCase.execute({
        securityId,
        personObjId: notificationDto.personObjectId,
        pin: '',
        pinValidUntilDate: '',
      });
      this.logger.debug('Successfully cleared PIN code');
      return true;
    } catch (error) {
      this.logger.error('Failed to clear PIN code', error);
      return false;
    }
  }

  /**
   * Confirms the notification to SIHOT
   */
  private async confirmNotification(
    securityId: string,
    taskId: string,
  ): Promise<boolean> {
    try {
      await this.postSihotSNotificationConfirmV001RequestUseCase.execute({
        securityId,
        taskObjId: taskId,
      });
      this.logger.debug('Successfully confirmed notification');
      return true;
    } catch (error) {
      this.logger.error('Failed to confirm notification', error);
      return false;
    }
  }

  /**
   * Notifies SIHOT about an error
   */
  private async notifySihotError(
    client: Client,
    taskId: string,
    errorMessage: string,
  ): Promise<void> {
    try {
      const securityId = await this.authenticateWithSihot(client);
      await this.postSihotSNotificationErrorSetV001RequestUseCase.execute({
        securityId,
        taskObjId: taskId,
        errorMessage,
      });
      this.logger.debug(
        `Successfully notified error to SIHOT: ${errorMessage}`,
      );
    } catch (error) {
      this.logger.error('Failed to notify error to SIHOT', error);
    }
  }
}
