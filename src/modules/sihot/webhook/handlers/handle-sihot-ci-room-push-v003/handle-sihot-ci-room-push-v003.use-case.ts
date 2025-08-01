import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Client } from 'src/modules/core/client/entities/client.entity';
import { GetClientUseCase } from 'src/modules/core/client/queries/get-client/get-client.use-case';
import { PostReservationUseCase } from 'src/modules/core/reservation/commands/post-reservation/post-reservation.use-case';
import { Reservation } from 'src/modules/core/reservation/entities/reservation.entity';
import { GetOSAdminClientByIntegrationUseCase } from 'src/modules/services/osadmin/client/queries/get-osadmin-client-by-integration/get-osadmin-client-by-integration.use-case';
import { PostSihotSAutenticateV003RequestUseCase } from 'src/modules/sihot/commands/post-sihot-s-authenticate-v003-request/post-sihot-s-authenticate-v003-request.use-case';
import { PostSihotSNotificationConfirmV001RequestUseCase } from 'src/modules/sihot/commands/post-sihot-s-notification-confirm-v001-request/post-sihot-s-notification-confirm-v001-request.use-case';
import { PostSihotSNotificationErrorSetV001RequestUseCase } from 'src/modules/sihot/commands/post-sihot-s-notification-error-set-v001-request/post-sihot-s-notification-error-set-v001-request.use-case';
import { PostSihotSPersonRoompinAssignV001RequestUseCase } from 'src/modules/sihot/commands/post-sihot-s-person-roompin-assign-v001-request/post-sihot-s-person-roompin-assign-v001-request.use-case';
import { SihotFieldValidator } from 'src/modules/sihot/utils/sihot-field-validator';
import { GetOSAccessHabitacionUseCase } from 'src/modules/services/osaccess/habitacion/queries/get-osaccess-habitacion/get-osaccess-habitacion.use-case';
import { PostOSAccessReservaPrototypeGenerarRapPasscodeUseCase } from 'src/modules/services/osaccess/reserva/commands/post-osaccess-reserva-prototype-generar-rap-passcode/post-osaccess-reserva-prototype-generar-rap-passcode.use-case';
import { PostOSAccessReservaUseCase } from 'src/modules/services/osaccess/reserva/commands/post-osaccess-reserva/post-osaccess-reserva.use-case';
import { OmnitecEncryptor } from 'src/lib/utils/cryptography/omnitec-encryptor';
import { PutOSAccessReservaPrototypeDesactivarUseCase } from 'src/modules/services/osaccess/reserva/commands/put-osaccess-reserva-prototype-desactivar/put-osaccess-reserva-prototype-desactivar.use-case';

interface SihotCIRoomPushNotificationDto {
  taskId: string;
  hotelId: string;
  personObjectId: string;
  reservationObjectId: string;
  datefrom: string;
  dateto: string;
  room: string;
  suiteRooms?: string[];
}

export interface HandleSihotCiRoomPushV003Dto {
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
          roomtype?: string;
          ROOMSINSUITE?: {
            ROOMINSUITE?: {
              room: string;
              category?: string;
              doorlockid?: string;
              ROOMINSUITEEXTENSIONS?: {
                ROOMINSUITEEXTENSION?: {
                  phone?: string;
                }[];
              };
              BEDSINROOMINSUITE?: {
                BEDINROOMINSUITE?: {
                  bed: string;
                  category: string;
                }[];
              };
            }[];
          };
        };
      };
      RESERVATION: {
        'RESERVATION-OBJID': string;
      };
    };
  };
}

@Injectable()
export class HandleSihotCiRoomPushV003UseCase {
  private readonly logger = new Logger(HandleSihotCiRoomPushV003UseCase.name);

  constructor(
    private readonly getClientUseCase: GetClientUseCase,
    private readonly postReservationUseCase: PostReservationUseCase,
    private readonly getOSAdminClientByIntegrationUseCase: GetOSAdminClientByIntegrationUseCase,
    private readonly postSihotSAutenticateV003RequestUseCase: PostSihotSAutenticateV003RequestUseCase,
    private readonly postSihotSPersonRoompinAssignV001RequestUseCase: PostSihotSPersonRoompinAssignV001RequestUseCase,
    private readonly postSihotSNotificationConfirmV001RequestUseCase: PostSihotSNotificationConfirmV001RequestUseCase,
    private readonly postSihotSNotificationErrorSetV001RequestUseCase: PostSihotSNotificationErrorSetV001RequestUseCase,
    private readonly getOSAccessHabitacionUseCase: GetOSAccessHabitacionUseCase,
    private readonly postOSAccessReservaPrototypeGenerarRapPasscodeUseCase: PostOSAccessReservaPrototypeGenerarRapPasscodeUseCase,
    private readonly postOSAccessReservaUseCase: PostOSAccessReservaUseCase,
    private readonly putOSAccessReservaPrototypeDesactivarUseCase: PutOSAccessReservaPrototypeDesactivarUseCase,
  ) {}

  /**
   * Handles the CI Room Push notification from SIHOT
   * @param notification - The notification data from SIHOT
   */
  async execute(notification: HandleSihotCiRoomPushV003Dto): Promise<void> {
    this.logger.debug('Processing SIHOT CI Room Push notification');
    let client: Client | null = null;

    try {
      const { AUTOTASK } = notification;
      const { ROOM } = AUTOTASK;
      const { RESERVATION } = ROOM;

      const notificationDto = this.parseNotification(
        AUTOTASK,
        ROOM,
        RESERVATION,
      );
      this.logger.debug(
        `Parsed notification DTO: ${JSON.stringify(notificationDto)}`,
      );

      client = await this.getClient(notificationDto.hotelId);

      if (!client) {
        this.logger.error('Client not found');
        throw new Error('Client not found');
      }

      await this.clearReservations(client, notificationDto);

      const pinCode = await this.handleRoomAssignment(client, notificationDto);

      if (!pinCode) {
        this.logger.error('Failed to generate PIN code');
        throw new Error('Failed to generate PIN code');
      }

      console.log('END');

      await this.notifySihot(client, notificationDto, pinCode);
    } catch (error) {
      this.logger.error('Error processing SIHOT notification', error);
      console.log('END ERROR');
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
    AUTOTASK: HandleSihotCiRoomPushV003Dto['AUTOTASK'],
    ROOM: HandleSihotCiRoomPushV003Dto['AUTOTASK']['ROOM'],
    RESERVATION: HandleSihotCiRoomPushV003Dto['AUTOTASK']['ROOM']['RESERVATION'],
  ): SihotCIRoomPushNotificationDto {
    // Handle suite rooms if roomtype is SUITE and ROOMSINSUITE is not empty
    let suiteRooms: string[] | undefined;
    const roomDetails = ROOM.ROOMBOOKING.ROOMDETAILS;
    const roomsInSuite = roomDetails.ROOMSINSUITE?.ROOMINSUITE;

    if (
      roomDetails.roomtype === 'SUITE' &&
      Array.isArray(roomsInSuite) &&
      roomsInSuite.length > 0
    ) {
      suiteRooms = roomsInSuite
        .filter(room => room?.room) // Ensure room number exists
        .map(room => room.room);

      if (suiteRooms.length > 0) {
        this.logger.debug(`Found suite rooms: ${JSON.stringify(suiteRooms)}`);
      } else {
        this.logger.warn('No valid suite rooms found in ROOMSINSUITE');
      }
    }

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
      suiteRooms,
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

  private async clearReservations(
    client: Client,
    notificationDto: SihotCIRoomPushNotificationDto,
  ): Promise<void> {
    this.logger.debug('Starting to clear reservations', {
      hotelId: client.integrationId,
      room: notificationDto.room,
      suiteRooms: notificationDto.suiteRooms,
    });

    try {
      // 1. Find the main room
      const mainRoom = await this.getOSAccessHabitacionUseCase.execute({
        instance: client.instanceId,
        apikey: client.osaccessApiKey,
        codigoInterface: notificationDto.room,
      });

      if (!mainRoom) {
        throw new Error(`Main room ${notificationDto.room} not found in OS Access`);
      }

      if (!Array.isArray(mainRoom.reservas)) {
        this.logger.warn(`No reservations found for main room ${notificationDto.room}`);
        return;
      }

      // 2. Find additional rooms if they exist
      const additionalRooms: any[] = [];
      if (notificationDto.suiteRooms?.length) {
        for (const suiteRoom of notificationDto.suiteRooms) {
          const suiteRoomResult = await this.getOSAccessHabitacionUseCase.execute({
            instance: client.instanceId,
            apikey: client.osaccessApiKey,
            codigoInterface: suiteRoom,
          });

          if (!suiteRoomResult) {
            this.logger.warn(`Additional room ${suiteRoom} not found in OS Access`);
            continue;
          }

          if (!Array.isArray(suiteRoomResult.reservas)) {
            this.logger.warn(`No reservations found for additional room ${suiteRoom}`);
            continue;
          }

          additionalRooms.push(suiteRoomResult);
        }
      }

      // 3. Cancel all active reservations for main room and additional rooms
      const allRooms = [mainRoom, ...additionalRooms];
      const activeReservations = allRooms.flatMap(room => 
        room.reservas.filter(reservation => reservation.activo)
      );

      if (activeReservations.length === 0) {
        this.logger.debug('No active reservations found to cancel');
        return;
      }

      this.logger.debug(`Found ${activeReservations.length} active reservations to cancel`);

      const cancellationResults = await Promise.allSettled(
        activeReservations.map(async (reservation) => {
          try {
            await this.putOSAccessReservaPrototypeDesactivarUseCase.execute({
              instance: client.instanceId,
              apikey: client.osaccessApiKey,
              id: reservation.id,
            });
            this.logger.debug(`Successfully cancelled reservation ${reservation.id}`);
            return true;
          } catch (error) {
            this.logger.error(`Failed to cancel reservation ${reservation.id}`, error);
            throw error;
          }
        })
      );

      // 4. Check if any cancellations failed
      const failures = cancellationResults.filter(
        result => result.status === 'rejected'
      );

      if (failures.length > 0) {
        const errorMessage = `Failed to cancel ${failures.length} out of ${activeReservations.length} reservations`;
        this.logger.error(errorMessage, {
          totalAttempts: cancellationResults.length,
          failures: failures.length,
          rooms: allRooms.map(room => room.codigoInterface),
        });
        throw new Error(errorMessage);
      }

      this.logger.debug('Successfully cleared all active reservations', {
        totalCancelled: activeReservations.length,
        rooms: allRooms.map(room => room.codigoInterface),
      });
    } catch (error) {
      this.logger.error('Error clearing reservations', {
        error: error.message,
        stack: error.stack,
        hotelId: client.integrationId,
        room: notificationDto.room,
      });
      throw error; // Propagar el error para que el flujo se detenga
    }
  }

  /**
   * Handles the room assignment process
   */
  private async handleRoomAssignment(
    client: Client,
    notificationDto: SihotCIRoomPushNotificationDto,
  ): Promise<string | null> {
    try {
      // 1. Find the main room.
      const mainRoom = await this.getOSAccessHabitacionUseCase.execute({
        instance: client.instanceId,
        apikey: client.osaccessApiKey,
        codigoInterface: notificationDto.room,
      });

      if (!mainRoom) {
        throw new Error('Main room not found.');
      }

      // 2. Find additional rooms if they exist.

      const additionalRooms: any[] = [];

      if (notificationDto.suiteRooms) {
        for (const suiteRoom of notificationDto.suiteRooms) {
          const suiteRoomResult =
            await this.getOSAccessHabitacionUseCase.execute({
              instance: client.instanceId,
              apikey: client.osaccessApiKey,
              codigoInterface: suiteRoom,
            });

          if (!suiteRoomResult) {
            throw new Error('Additional room not found.');
          }

          additionalRooms.push(suiteRoomResult);
        }
      }

      console.log('mainRoom', mainRoom);
      console.log('additionalRooms', additionalRooms);

      // 3. Generate the reservation in OSAccess.
      const osaccessReservation = await this.postOSAccessReservaUseCase.execute(
        {
          instance: client.instanceId,
          apikey: client.osaccessApiKey,
          fechaEntrada: notificationDto.datefrom,
          fechaSalida: notificationDto.dateto,
          habitacionesIds: [
            mainRoom.id,
            ...additionalRooms.map(room => room.id),
          ],
          areasComunesIds: [],
        },
      );

      console.log('osaccessReservation', osaccessReservation);

      // 4. Generate a passcode type guest card for the reservation.
      const tarjetaHuesped =
        await this.postOSAccessReservaPrototypeGenerarRapPasscodeUseCase.execute(
          {
            instance: client.instanceId,
            apikey: client.osaccessApiKey,
            reservaId: osaccessReservation.id,
            plantillaId: client.plantillaPasscodeId,
          },
        );

      console.log('tarjetaHuesped', tarjetaHuesped);

      const passcode = tarjetaHuesped.extra.passcodes[0].keyboardPwd;

      console.log('passcode', passcode);

      // 5. Decrypt the passcode.

      const decryptedPasscode = OmnitecEncryptor.decrypt(passcode);

      console.log('decryptedPasscode', decryptedPasscode);

      // 6. Save the reservation in the Omnihub database.
      await this.saveReservation(client, notificationDto, osaccessReservation);

      return decryptedPasscode;
    } catch (error) {
      this.logger.error('Error generating access codes', error);
      return null;
    }
  }

  /**
   * Saves the reservation in the local database.
   */
  private async saveReservation(
    client: Client,
    notificationDto: SihotCIRoomPushNotificationDto,
    osaccessResult: any,
  ): Promise<Reservation> {
    return this.postReservationUseCase.execute({
      clientId: client.id,
      integrationReservationId: notificationDto.reservationObjectId,
      osaccessReservationId: osaccessResult.id,
      rawOsaccessResponse: osaccessResult,
    });
  }

  /**
   * Notifies SIHOT about the room assignment status.
   */
  private async notifySihot(
    client: Client,
    notificationDto: SihotCIRoomPushNotificationDto,
    pinCode: string,
  ): Promise<void> {
    try {
      const securityId = await this.authenticateWithSihot(client);

      const pinAssigned = await this.assignPinToPerson(
        securityId,
        notificationDto,
        pinCode,
      );
      if (!pinAssigned) {
        await this.notifySihotError(
          client,
          notificationDto.taskId,
          'Failed to assign PIN to person.',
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
          'Failed to confirm notification.',
        );
        return;
      }
    } catch (error) {
      this.logger.error('Error notifying SIHOT.', error);
      await this.notifySihotError(
        client,
        notificationDto.taskId,
        error.message,
      );
    }
  }

  /**
   * Authenticates with SIHOT and returns the security ID.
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
   * Assigns a PIN code to a person in SIHOT
   */
  private async assignPinToPerson(
    securityId: string,
    notificationDto: SihotCIRoomPushNotificationDto,
    pinCode: string,
  ): Promise<boolean> {
    try {
      await this.postSihotSPersonRoompinAssignV001RequestUseCase.execute({
        securityId,
        personObjId: notificationDto.personObjectId,
        pin: pinCode,
        pinValidUntilDate: notificationDto.dateto,
      });
      this.logger.debug('Successfully assigned PIN to person.');
      return true;
    } catch (error) {
      this.logger.error('Failed to assign PIN to person.', error);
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

  /**
   * Formats a date string to ISO format without milliseconds
   * Returns a string with the start and end of the day in ISO format
   */
  private formatDate(dateInput: string): string {
    const date = new Date(dateInput);
    date.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    return (
      date.toISOString().split('.')[0] +
      'Z' +
      ' - ' +
      endOfDay.toISOString().split('.')[0] +
      'Z'
    );
  }

  private formatDateForPasscode(dateInput: string): string {
    const date = new Date(dateInput);
    date.setHours(0, 0, 0, 0);
    return date.toISOString().split('.')[0] + 'Z';
  }
}
