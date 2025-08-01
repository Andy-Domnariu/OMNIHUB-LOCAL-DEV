import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Client } from 'src/modules/core/client/entities/client.entity';
import { GetClientUseCase } from 'src/modules/core/client/queries/get-client/get-client.use-case';
import { GetReservationListUseCase } from 'src/modules/core/reservation/queries/get-reservation-list/get-reservation-list.use-case';
import { PutOSAccessReservasOnlineCancelUseCase } from 'src/modules/services/osaccess/reserva/commands/deprecated-put-osaccess-reserva-online-cancel/put-osaccess-reservas-online-cancel.use-case';
import { GetOSAdminClientByIntegrationUseCase } from 'src/modules/services/osadmin/client/queries/get-osadmin-client-by-integration/get-osadmin-client-by-integration.use-case';
import { PostSihotSAutenticateV003RequestUseCase } from 'src/modules/sihot/commands/post-sihot-s-authenticate-v003-request/post-sihot-s-authenticate-v003-request.use-case';
import { PostSihotSNotificationConfirmV001RequestUseCase } from 'src/modules/sihot/commands/post-sihot-s-notification-confirm-v001-request/post-sihot-s-notification-confirm-v001-request.use-case';
import { PostSihotSPersonRoompinAssignV001RequestUseCase } from 'src/modules/sihot/commands/post-sihot-s-person-roompin-assign-v001-request/post-sihot-s-person-roompin-assign-v001-request.use-case';
import { PostSihotSNotificationErrorSetV001RequestUseCase } from 'src/modules/sihot/commands/post-sihot-s-notification-error-set-v001-request/post-sihot-s-notification-error-set-v001-request.use-case';
import { SihotFieldValidator } from 'src/modules/sihot/utils/sihot-field-validator';
import { PostOSAccessReservasGenerateRapPasscodeAndQRUseCase } from 'src/modules/services/osaccess/reserva/commands/deprecated-post-osaccess-reserva-generate-rap-passcode-and-qr/post-osaccess-reservas-generate-rap-passcode-and-qr.use-case';
import { PostOSAccessReservasGenerateRapPasscodeAndQRDto } from 'src/modules/services/osaccess/reserva/commands/deprecated-post-osaccess-reserva-generate-rap-passcode-and-qr/post-osaccess-reservas-generate-rap-passcode-and-qr.dto';
import { PostReservationUseCase } from 'src/modules/core/reservation/commands/post-reservation/post-reservation.use-case';
import { PutReservationUseCase } from 'src/modules/core/reservation/commands/put-reservation/put-reservation.use-case';
import { PutOSAccessReservaPrototypeDesactivarUseCase } from 'src/modules/services/osaccess/reserva/commands/put-osaccess-reserva-prototype-desactivar/put-osaccess-reserva-prototype-desactivar.use-case';
import { OmnitecEncryptor } from 'src/lib/utils/cryptography/omnitec-encryptor';
import { GetOSAccessHabitacionUseCase } from 'src/modules/services/osaccess/habitacion/queries/get-osaccess-habitacion/get-osaccess-habitacion.use-case';
import { PostOSAccessReservaPrototypeGenerarRapPasscodeUseCase } from 'src/modules/services/osaccess/reserva/commands/post-osaccess-reserva-prototype-generar-rap-passcode/post-osaccess-reserva-prototype-generar-rap-passcode.use-case';
import { PostOSAccessReservaUseCase } from 'src/modules/services/osaccess/reserva/commands/post-osaccess-reserva/post-osaccess-reserva.use-case';

/*
Hay algo llamado activeDevice, en realidad es tarjetahuesped, pero no se limpio el codigo aun.
*/

interface SihotRMRoomPushNotificationDto {
  taskId: string;
  hotelId: string;
  personObjectId: string;
  reservationObjectId: string;
  datefrom: string;
  dateto: string;
  oldRoom: string;
  newRoom: string;
  suiteRooms?: string[];
}

export interface HandleSihotRMRoomPushV004Dto {
  AUTOTASK: {
    'TASK-OBJID': string;
    PERSON: {
      hotel: string;
      'PERSON-OBJID': string;
      datefrom: string;
      dateto: string;
      RESERVATION: {
        'RESERVATION-OBJID': string;
      };
    };
    OLDROOM: {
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
    ROOM: {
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
}

/**
 * Interface representing an OS Access room device
 */
interface OSAccessDevice {
  codigo: string;
  rapLockId: string;
  activo: boolean;
  dispositivos: Array<{
    rapLockId: string;
    activo: boolean;
  }>;
}

/**
 * Interface representing an OS Access room
 */
interface OSAccessRoom {
  id: number;
  codigo: string;
  codigoInterface: string;
  descripcion: string;
  activo: boolean;
  dispositivos: OSAccessDevice[];
}

/**
 * Interface representing an OS Access reservation
 */
interface OSAccessReservation {
  id: number;
  codigo: string;
  fechaEntrada: string;
  fechaSalida: string;
  activo: boolean;
}

@Injectable()
export class HandleSihotRMRoomPushV004UseCase {
  private readonly logger = new Logger(HandleSihotRMRoomPushV004UseCase.name);

  constructor(
    private readonly getClientUseCase: GetClientUseCase,
    private readonly getOSAdminClientByIntegrationUseCase: GetOSAdminClientByIntegrationUseCase,
    private readonly postReservationUseCase: PostReservationUseCase,
    private readonly postSihotSAutenticateV003RequestUseCase: PostSihotSAutenticateV003RequestUseCase,
    private readonly postSihotSPersonRoompinAssignV001RequestUseCase: PostSihotSPersonRoompinAssignV001RequestUseCase,
    private readonly postSihotSNotificationConfirmV001RequestUseCase: PostSihotSNotificationConfirmV001RequestUseCase,
    private readonly postSihotSNotificationErrorSetV001RequestUseCase: PostSihotSNotificationErrorSetV001RequestUseCase,
    private readonly putReservationUseCase: PutReservationUseCase,
    private readonly putOSAccessReservaPrototypeDesactivarUseCase: PutOSAccessReservaPrototypeDesactivarUseCase,
    private readonly getOSAccessHabitacionUseCase: GetOSAccessHabitacionUseCase,
    private readonly postOSAccessReservaPrototypeGenerarRapPasscodeUseCase: PostOSAccessReservaPrototypeGenerarRapPasscodeUseCase,
    private readonly getReservationListUseCase: GetReservationListUseCase,
    private readonly postOSAccessReservaUseCase: PostOSAccessReservaUseCase,
  ) {}

  /**
   * Handles the RM Room Push notification from SIHOT
   * @param notification - The notification data from SIHOT
   */
  async execute(notification: HandleSihotRMRoomPushV004Dto): Promise<void> {
    this.logger.debug('Processing SIHOT RM Room Push notification');
    let client: Client | null = null;

    try {
      const notificationDto = this.parseNotification(notification);
      this.logger.debug(
        `Parsed notification DTO: ${JSON.stringify(notificationDto)}`,
      );

      client = await this.getClient(notificationDto.hotelId);

      // First, cancel the old room reservation
      await this.handleDelete(client, notificationDto);

      // Clear reservations from the new room before assigning it
      await this.clearReservations(client, {
        room: notificationDto.newRoom,
        suiteRooms: notificationDto.suiteRooms,
      });

      // Then, create a new reservation for the new room
      const pinCode = await this.handleRoomAssignment(client, notificationDto);
      if (!pinCode) {
        throw new Error('Failed to generate PIN code for new room');
      }

      await this.notifySihot(client, notificationDto, pinCode);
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
    notification: HandleSihotRMRoomPushV004Dto,
  ): SihotRMRoomPushNotificationDto {
    const { AUTOTASK } = notification;
    const { PERSON, OLDROOM, ROOM } = AUTOTASK;
    const { RESERVATION } = PERSON;

    // Handle suite rooms if roomtype is SUITE
    let suiteRooms: string[] | undefined;
    if (ROOM.roomtype === 'SUITE' && ROOM.ROOMSINSUITE?.ROOMINSUITE) {
      suiteRooms = ROOM.ROOMSINSUITE.ROOMINSUITE.filter(room => room.room) // Ensure room number exists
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
      hotelId: SihotFieldValidator.validateField(PERSON?.hotel, 'PERSON.hotel'),
      personObjectId: SihotFieldValidator.validateField(
        PERSON?.['PERSON-OBJID'],
        'PERSON.PERSON-OBJID',
      ),
      reservationObjectId: SihotFieldValidator.validateField(
        RESERVATION?.['RESERVATION-OBJID'],
        'RESERVATION.RESERVATION-OBJID',
      ),
      datefrom: SihotFieldValidator.validateField(
        PERSON?.datefrom,
        'PERSON.datefrom',
      ),
      dateto: SihotFieldValidator.validateField(
        PERSON?.dateto,
        'PERSON.dateto',
      ),
      oldRoom: SihotFieldValidator.validateField(OLDROOM?.room, 'OLDROOM.room'),
      newRoom: SihotFieldValidator.validateField(ROOM?.room, 'ROOM.room'),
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
   * Handles the delete keycard operation for the old room
   */
  private async handleDelete(
    client: Client,
    notificationDto: SihotRMRoomPushNotificationDto,
  ): Promise<void> {
    const omnihubReservations = await this.getReservations(
      notificationDto.reservationObjectId,
    );

    // Get OS Access reservations
    const osaccessReservations = omnihubReservations.map(
      reservation => reservation.osaccessReservationId,
    );

    // Cancel all reservations found
    for (const reservation of osaccessReservations) {
      await this.cancelOSAccessReservation(client, reservation);
    }

    const reservationId = omnihubReservations.find(
      reservation =>
        reservation.integrationReservationId ===
        notificationDto.reservationObjectId,
    )?.id;

    if (!reservationId) {
      this.logger.error(
        `Reservation not found in Omnihub: ${notificationDto.reservationObjectId}`,
      );
    }

    // Update the reservation in Omnihub
    if (reservationId) {
      await this.putReservationUseCase.execute({
        id: reservationId,
        integrationReservationId: notificationDto.reservationObjectId,
        osaccessReservationId: 0,
        rawOsaccessResponse: '',
      });
    }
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
   * Clears all existing reservations for the specified rooms
   * @param client - The client entity
   * @param params - Object containing room information
   * @throws Error if room not found or if reservation cancellation fails
   */
  private async clearReservations(
    client: Client,
    params: { room: string; suiteRooms?: string[] },
  ): Promise<void> {
    this.logger.debug('Starting to clear reservations', {
      hotelId: client.integrationId,
      room: params.room,
      suiteRooms: params.suiteRooms,
    });

    try {
      // 1. Find and validate the main room
      const mainRoom = await this.getOSAccessHabitacionUseCase.execute({
        instance: client.instanceId,
        apikey: client.osaccessApiKey,
        codigoInterface: params.room,
      });

      if (!mainRoom) {
        throw new Error(`Room ${params.room} not found in OS Access`);
      }

      if (!Array.isArray(mainRoom.reservas)) {
        this.logger.warn(`No reservations found for room ${params.room}`);
        return;
      }

      // 2. Find and validate additional rooms if they exist
      const additionalRooms: any[] = [];
      if (params.suiteRooms?.length) {
        for (const suiteRoom of params.suiteRooms) {
          const suiteRoomResult =
            await this.getOSAccessHabitacionUseCase.execute({
              instance: client.instanceId,
              apikey: client.osaccessApiKey,
              codigoInterface: suiteRoom,
            });

          if (!suiteRoomResult) {
            this.logger.warn(
              `Additional room ${suiteRoom} not found in OS Access`,
            );
            continue;
          }

          if (!Array.isArray(suiteRoomResult.reservas)) {
            this.logger.warn(
              `No reservations found for additional room ${suiteRoom}`,
            );
            continue;
          }

          additionalRooms.push(suiteRoomResult);
        }
      }

      // 3. Cancel all active reservations for main room and additional rooms
      const allRooms = [mainRoom, ...additionalRooms];
      const activeReservations = allRooms.flatMap(room =>
        room.reservas.filter(reservation => reservation.activo),
      );

      if (activeReservations.length === 0) {
        this.logger.debug('No active reservations found to cancel');
        return;
      }

      this.logger.debug(
        `Found ${activeReservations.length} active reservations to cancel`,
      );

      const cancellationResults = await Promise.allSettled(
        activeReservations.map(async reservation => {
          try {
            await this.putOSAccessReservaPrototypeDesactivarUseCase.execute({
              instance: client.instanceId,
              apikey: client.osaccessApiKey,
              id: reservation.id,
            });
            this.logger.debug(
              `Successfully cancelled reservation ${reservation.id}`,
            );
            return true;
          } catch (error) {
            this.logger.error(
              `Failed to cancel reservation ${reservation.id}`,
              error,
            );
            throw error;
          }
        }),
      );

      // 4. Check if any cancellations failed
      const failures = cancellationResults.filter(
        result => result.status === 'rejected',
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
      this.logger.error('hanle clearing reservations', {
        error: error.message,
        stack: error.stack,
        hotelId: client.integrationId,
        room: params.room,
      });
    }
  }

  /**
   * Handles the room assignment process for a room move operation
   * @param client - The client entity
   * @param notificationDto - The notification data
   * @returns The generated PIN code or null if failed
   */
  private async handleRoomAssignment(
    client: Client,
    notificationDto: SihotRMRoomPushNotificationDto,
  ): Promise<string | null> {
    try {
      // 1. Find the main room
      const mainRoom = await this.getOSAccessHabitacionUseCase.execute({
        instance: client.instanceId,
        apikey: client.osaccessApiKey,
        codigoInterface: notificationDto.newRoom,
      });

      if (!mainRoom || !this.isValidRoom(mainRoom)) {
        throw new Error(`Invalid or inactive room ${notificationDto.newRoom}`);
      }

      // 2. Find additional rooms if they exist
      const additionalRooms = await this.findAdditionalRooms(
        client,
        notificationDto,
      );

      this.logger.debug('Room information retrieved', {
        mainRoom: {
          code: mainRoom.codigo,
          interfaceCode: mainRoom.codigoInterface,
          activeDevice: this.getActiveDevice(mainRoom).rapLockId,
        },
        additionalRooms: additionalRooms.map(room => ({
          code: room.codigo,
          interfaceCode: room.codigoInterface,
        })),
      });

      // 3. Update existing reservations
      const omnihubReservations = await this.getReservations(
        notificationDto.reservationObjectId,
      );

      // Cancel existing OS Access reservations
      await this.cancelExistingReservations(client, omnihubReservations);

      // Update Omnihub reservation
      const reservationId = await this.updateOmnihubReservation(
        omnihubReservations,
        notificationDto,
      );

      this.logger.debug('Reservation ID retrieved', { reservationId });

      // 4. Create new OS Access reservation
      const newReservation = await this.createOSAccessReservation(
        client,
        notificationDto,
        mainRoom,
        additionalRooms,
      );

      if (!newReservation) {
        throw new Error('Failed to create new OS Access reservation');
      }

      this.logger.debug('New reservation created', {
        newReservation: {
          id: newReservation.id,
          code: newReservation.codigo,
          active: newReservation.activo,
        },
      });

      // 5. Generate guest card passcode
      const passcode = await this.generateGuestCardPasscode(
        client,
        newReservation,
      );

      if (!passcode) {
        throw new Error('Failed to generate guest card passcode');
      }

      // 6. Save the new reservation in Omnihub
      await this.saveReservation(client, notificationDto, newReservation);

      this.logger.debug('Passcode generated successfully', {
        reservationId: newReservation.id,
        roomCode: newReservation.codigo,
      });

      return passcode;
    } catch (error) {
      this.logger.error('Error in room assignment process', {
        error: error.message,
        notificationDto,
      });
      return null;
    }
  }

  /**
   * Finds additional rooms for suite reservations
   * @returns Array of OS Access rooms
   */
  private async findAdditionalRooms(
    client: Client,
    notificationDto: SihotRMRoomPushNotificationDto,
  ): Promise<OSAccessRoom[]> {
    if (!notificationDto.suiteRooms?.length) {
      return [];
    }

    const additionalRooms: OSAccessRoom[] = [];
    for (const suiteRoom of notificationDto.suiteRooms) {
      const roomResult = await this.getOSAccessHabitacionUseCase.execute({
        instance: client.instanceId,
        apikey: client.osaccessApiKey,
        codigoInterface: suiteRoom,
      });

      if (!roomResult) {
        throw new Error(`Additional room ${suiteRoom} not found`);
      }

      if (!this.isValidRoom(roomResult)) {
        throw new Error(`Invalid room data for room ${suiteRoom}`);
      }

      additionalRooms.push(roomResult);
    }

    return additionalRooms;
  }

  /**
   * Validates if a room has the required data
   */
  private isValidRoom(room: any): room is OSAccessRoom {
    return (
      room &&
      typeof room.codigo === 'string' &&
      typeof room.codigoInterface === 'string' &&
      Array.isArray(room.dispositivos) &&
      room.dispositivos.length > 0 &&
      room.dispositivos.some(
        (device: any) => device.rapLockId && device.activo === true,
      )
    );
  }

  /**
   * Gets the active device from a room
   */
  private getActiveDevice(room: OSAccessRoom): OSAccessDevice {
    const activeDevice = room.dispositivos.find(device => device.activo);
    if (!activeDevice) {
      throw new Error(
        `No active device found for room ${room.codigoInterface}`,
      );
    }
    return activeDevice;
  }

  /**
   * Cancels existing OS Access reservations
   */
  private async cancelExistingReservations(
    client: Client,
    omnihubReservations: any[],
  ): Promise<void> {
    const osaccessReservations = omnihubReservations.map(
      reservation => reservation.osaccessReservationId,
    );

    for (const reservationId of osaccessReservations) {
      await this.cancelOSAccessReservation(client, reservationId);
    }
  }

  /**
   * Updates the Omnihub reservation record
   */
  private async updateOmnihubReservation(
    omnihubReservations: any[],
    notificationDto: SihotRMRoomPushNotificationDto,
  ): Promise<string | undefined> {
    const reservationId = omnihubReservations.find(
      reservation =>
        reservation.integrationReservationId ===
        notificationDto.reservationObjectId,
    )?.id;

    if (reservationId) {
      await this.putReservationUseCase.execute({
        id: reservationId,
        integrationReservationId: notificationDto.reservationObjectId,
        osaccessReservationId: 0,
        rawOsaccessResponse: '',
      });
    }

    return reservationId;
  }

  /**
   * Creates a new OS Access reservation
   */
  private async createOSAccessReservation(
    client: Client,
    notificationDto: SihotRMRoomPushNotificationDto,
    mainRoom: OSAccessRoom,
    additionalRooms: OSAccessRoom[],
  ): Promise<OSAccessReservation> {
    const activeDevice = this.getActiveDevice(mainRoom);

    this.logger.debug('Creating new reservation', {
      roomCode: activeDevice.codigo,
      rapLockId: activeDevice.rapLockId,
      dateFrom: notificationDto.datefrom,
      dateTo: notificationDto.dateto,
    });

    try {
      const osaccessReservation = await this.postOSAccessReservaUseCase.execute({
        instance: client.instanceId,
        apikey: client.osaccessApiKey,
        fechaEntrada: notificationDto.datefrom,
        fechaSalida: notificationDto.dateto,
        habitacionesIds: [
          mainRoom.id,
          ...additionalRooms.map(room => room.id),
        ],
        areasComunesIds: [],
      });

      if (!osaccessReservation?.id) {
        throw new Error('Invalid reservation response from OS Access');
      }

      this.logger.debug('New reservation created', {
        newReservation: {
          id: osaccessReservation.id,
          code: activeDevice.codigo,
          active: true,
        },
      });

      return {
        id: osaccessReservation.id,
        codigo: activeDevice.codigo,
        fechaEntrada: notificationDto.datefrom,
        fechaSalida: notificationDto.dateto,
        activo: true,
      };
    } catch (error) {
      this.logger.error('Error creating OS Access reservation', {
        error: error.message,
        roomCode: activeDevice.codigo,
        dateFrom: notificationDto.datefrom,
        dateTo: notificationDto.dateto,
      });
      throw error;
    }
  }

  /**
   * Generates a guest card passcode for the reservation
   */
  private async generateGuestCardPasscode(
    client: Client,
    reservation: OSAccessReservation,
  ): Promise<string | null> {
    try {
      if (!reservation.codigo) {
        throw new Error('Invalid reservation code');
      }

      const tarjetaHuesped =
        await this.postOSAccessReservaPrototypeGenerarRapPasscodeUseCase.execute(
          {
            instance: client.instanceId,
            apikey: client.osaccessApiKey,
            reservaId: reservation.id,
            plantillaId: client.plantillaPasscodeId,
          },
        );

      if (!tarjetaHuesped?.extra?.passcodes?.[0]?.keyboardPwd) {
        throw new Error('Invalid passcode response from OS Access');
      }

      const passcode = tarjetaHuesped.extra.passcodes[0].keyboardPwd;
      return OmnitecEncryptor.decrypt(passcode);
    } catch (error) {
      this.logger.error('Error generating guest card passcode', {
        error: error.message,
        reservationId: reservation.id,
        roomCode: reservation.codigo,
      });
      return null;
    }
  }

  /**
   * Saves the reservation in the local database
   */
  private async saveReservation(
    client: Client,
    notificationDto: SihotRMRoomPushNotificationDto,
    osaccessResult: OSAccessReservation,
  ): Promise<void> {
    try {
      await this.postReservationUseCase.execute({
        clientId: client.id,
        integrationReservationId: notificationDto.reservationObjectId,
        osaccessReservationId: osaccessResult.id,
        rawOsaccessResponse: JSON.stringify(osaccessResult),
      });
      this.logger.debug(
        `Successfully saved reservation for room ${osaccessResult.codigo}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to save reservation for room ${osaccessResult.codigo}`,
        error,
      );
      throw error;
    }
  }

  /**
   * Notifies SIHOT about the room move status
   * Optimized to reuse security ID for multiple operations
   */
  private async notifySihot(
    client: Client,
    notificationDto: SihotRMRoomPushNotificationDto,
    pinCode: string,
  ): Promise<void> {
    let securityId: string | null = null;

    try {
      securityId = await this.authenticateWithSihot(client);

      const [pinAssigned, confirmed] = await Promise.all([
        this.assignPinToPerson(securityId, notificationDto, pinCode),
        this.confirmNotification(securityId, notificationDto.taskId),
      ]);

      if (!pinAssigned || !confirmed) {
        const errorMessage = !pinAssigned
          ? 'Failed to assign PIN to person'
          : 'Failed to confirm notification';
        await this.notifySihotError(
          client,
          notificationDto.taskId,
          errorMessage,
        );
      }
    } catch (error) {
      this.logger.error('Error notifying SIHOT', {
        error: error.message,
        taskId: notificationDto.taskId,
      });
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
   * Assigns a PIN code to a person in SIHOT
   */
  private async assignPinToPerson(
    securityId: string,
    notificationDto: SihotRMRoomPushNotificationDto,
    pinCode: string,
  ): Promise<boolean> {
    try {
      await this.postSihotSPersonRoompinAssignV001RequestUseCase.execute({
        securityId,
        personObjId: notificationDto.personObjectId,
        pin: pinCode,
        pinValidUntilDate: this.formatDateForSihot(notificationDto.dateto),
      });
      this.logger.debug('Successfully assigned PIN to person');
      return true;
    } catch (error) {
      this.logger.error('Failed to assign PIN to person', error);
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

  /**
   * Formats a date string to YYYY-MM-DD format for SIHOT
   */
  private formatDateForSihot(dateInput: string): string {
    const date = new Date(dateInput);
    return date.toISOString().split('T')[0];
  }
}
