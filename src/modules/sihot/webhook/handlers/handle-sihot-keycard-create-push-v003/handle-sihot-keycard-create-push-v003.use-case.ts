import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Client } from 'src/modules/core/client/entities/client.entity';
import { GetOSAdminClientByIntegrationUseCase } from 'src/modules/services/osadmin/client/queries/get-osadmin-client-by-integration/get-osadmin-client-by-integration.use-case';
import { GetClientUseCase } from 'src/modules/core/client/queries/get-client/get-client.use-case';
import { PostOSAccessReservasGenerateRapPasscodeAndQRUseCase } from 'src/modules/services/osaccess/reserva/commands/deprecated-post-osaccess-reserva-generate-rap-passcode-and-qr/post-osaccess-reservas-generate-rap-passcode-and-qr.use-case';
import { PostOSAccessReservasGenerateRapPasscodeAndQRDto } from 'src/modules/services/osaccess/reserva/commands/deprecated-post-osaccess-reserva-generate-rap-passcode-and-qr/post-osaccess-reservas-generate-rap-passcode-and-qr.dto';
import { SihotFieldValidator } from 'src/modules/sihot/utils/sihot-field-validator';
import { Reservation } from 'src/modules/core/reservation/entities/reservation.entity';
import { GetReservationUseCase } from 'src/modules/core/reservation/queries/get-reservation/get-reservation.use-case';
import { PostReservationUseCase } from 'src/modules/core/reservation/commands/post-reservation/post-reservation.use-case';
import { PostSihotSPersonRoompinAssignV001RequestUseCase } from 'src/modules/sihot/commands/post-sihot-s-person-roompin-assign-v001-request/post-sihot-s-person-roompin-assign-v001-request.use-case';
import { PostSihotSAutenticateV003RequestUseCase } from 'src/modules/sihot/commands/post-sihot-s-authenticate-v003-request/post-sihot-s-authenticate-v003-request.use-case';
import { PostSihotSNotificationConfirmV001RequestUseCase } from 'src/modules/sihot/commands/post-sihot-s-notification-confirm-v001-request/post-sihot-s-notification-confirm-v001-request.use-case';
import { PostSihotSNotificationErrorSetV001RequestUseCase } from 'src/modules/sihot/commands/post-sihot-s-notification-error-set-v001-request/post-sihot-s-notification-error-set-v001-request.use-case';
import { PutOSAccessReservaPrototypeDesactivarUseCase } from 'src/modules/services/osaccess/reserva/commands/put-osaccess-reserva-prototype-desactivar/put-osaccess-reserva-prototype-desactivar.use-case';
import { GetOSAccessReservaUseCase } from 'src/modules/services/osaccess/reserva/queries/get-reserva/get-osaccess-reserva.use-case';
import { PostOSAccessReservaUseCase } from 'src/modules/services/osaccess/reserva/commands/post-osaccess-reserva/post-osaccess-reserva.use-case';
import { GetOSAccessHabitacionUseCase } from 'src/modules/services/osaccess/habitacion/queries/get-osaccess-habitacion/get-osaccess-habitacion.use-case';
import { PutOSAccessTarjetaHuespedPrototypeDesactivarUseCase } from 'src/modules/services/osaccess/tarjeta-huesped/commands/put-osaccess-tarjeta-huesped-prototype-desactivar/put-osaccess-tarjeta-huesped-prototype-desactivar.use-case';

/**
 * Interface for the parsed notification data
 */
interface SihotKeycardCreateNotificationDto {
  taskId: string;
  hotelId: string;
  personObjectId: string;
  reservationObjectId: string;
  email: string | null;
  datefrom: string;
  dateto: string;
  room: string;
  function: number;
  key: string | null;
  suiteRooms?: string[];
}

/**
 * Interface for the SIHOT notification structure
 */
export interface HandleSihotKeycardCreatePushV003Dto {
  AUTOTASK: {
    'TASK-OBJID': string;
    PERSON: {
      hotel: string;
      'PERSON-OBJID': string;
      email1: string;
      datefrom: string;
      dateto: string;
      RESERVATION: {
        'RESERVATION-OBJID': string;
      };
    };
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
    KEYCARD: {
      function: string;
      arrivaltime?: string;
      arrivaldate?: string;
      departuretime?: string;
      departuredate?: string;
      'ADDITIONAL-OPTIONS'?: {
        'ADDITIONAL-OPTION'?: {
          KEY?: string;
        };
      };
    };
  };
}

/**
 * Use case for handling SIHOT keycard creation notifications
 * Note: If multiple CREATE KEYCARD keys are created, when searching in the omnihub db
 * by reservation, it only returns the first one created, causing the delete to fail.
 * TODO: Fix by retrieving an array of all omnihub reservations and iterating the cancel.
 */
@Injectable()
export class HandleSihotKeycardCreatePushV003UseCase {
  private readonly logger = new Logger(
    HandleSihotKeycardCreatePushV003UseCase.name,
  );

  constructor(
    private readonly getClientUseCase: GetClientUseCase,
    private readonly postReservationUseCase: PostReservationUseCase,
    private readonly getOSAdminClientByIntegrationUseCase: GetOSAdminClientByIntegrationUseCase,
    private readonly getReservationUseCase: GetReservationUseCase,
    private readonly postOSAccessReservasGenerateRapPasscodeAndQRUseCase: PostOSAccessReservasGenerateRapPasscodeAndQRUseCase,
    private readonly postSihotSAutenticateV003RequestUseCase: PostSihotSAutenticateV003RequestUseCase,
    private readonly postSihotSPersonRoompinAssignV001RequestUseCase: PostSihotSPersonRoompinAssignV001RequestUseCase,
    private readonly postSihotSNotificationConfirmV001RequestUseCase: PostSihotSNotificationConfirmV001RequestUseCase,
    private readonly putOSAccessTarjetaHuespedPrototypeDesactivarUseCase: PutOSAccessTarjetaHuespedPrototypeDesactivarUseCase,
    private readonly postSihotSNotificationErrorSetV001RequestUseCase: PostSihotSNotificationErrorSetV001RequestUseCase,
    private readonly getOSAccessReservaUseCase: GetOSAccessReservaUseCase,
    private readonly postOSAccessReservaUseCase: PostOSAccessReservaUseCase,
    private readonly getOSAccessHabitacionUseCase: GetOSAccessHabitacionUseCase,
  ) {}

  /**
   * Handles the keycard creation notification from SIHOT
   * @param notification - The notification data from SIHOT
   */
  async execute(
    notification: HandleSihotKeycardCreatePushV003Dto,
  ): Promise<void> {
    this.logger.debug('Processing SIHOT Keycard Create notification');
    let client: Client | null = null;

    try {
      console.log('notification', notification);

      const notificationDto = this.parseNotification(notification);
      this.logger.debug(
        `Parsed notification DTO: ${JSON.stringify(notificationDto)}`,
      );

      client = await this.getClient(notificationDto.hotelId);

      if (notificationDto.function === 1 || notificationDto.function === 2) {
        await this.handleCreateOrCopy(client, notificationDto);
      } else if (notificationDto.function === 0) {
        await this.handleDelete(client, notificationDto);
      } else {
        throw new Error(`Invalid function value: ${notificationDto.function}`);
      }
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
    notification: HandleSihotKeycardCreatePushV003Dto,
  ): SihotKeycardCreateNotificationDto {
    const { AUTOTASK } = notification;
    const { PERSON, ROOMDETAILS, KEYCARD } = AUTOTASK;
    const { RESERVATION } = PERSON;

    // Determine the datefrom value based on available fields
    let datefrom = PERSON.datefrom;
    if (KEYCARD.arrivaldate) {
      datefrom = KEYCARD.arrivaldate;
      if (KEYCARD.arrivaltime) {
        // Combine date and time if both are available
        const [date] = datefrom.split('T');
        const [time] = KEYCARD.arrivaltime.split('T');
        datefrom = `${date}T${time}`;
      }
    }

    // Determine the dateto value based on available fields
    let dateto = PERSON.dateto;
    if (KEYCARD.departuredate) {
      dateto = KEYCARD.departuredate;
      if (KEYCARD.departuretime) {
        // Combine date and time if both are available
        const [date] = dateto.split('T');
        const [time] = KEYCARD.departuretime.split('T');
        dateto = `${date}T${time}`;
      }
    }

    // Handle suite rooms if roomtype is SUITE
    let suiteRooms: string[] | undefined;
    if (
      ROOMDETAILS.roomtype === 'SUITE' &&
      ROOMDETAILS.ROOMSINSUITE?.ROOMINSUITE
    ) {
      suiteRooms = ROOMDETAILS.ROOMSINSUITE.ROOMINSUITE.filter(
        room => room.room,
      ) // Ensure room number exists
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
      email: SihotFieldValidator.validateField(
        SihotFieldValidator.normalizeField(PERSON?.email1),
        'PERSON.email1',
        { allowEmpty: true },
      ),
      datefrom: SihotFieldValidator.validateField(datefrom, 'datefrom'),
      dateto: SihotFieldValidator.validateField(dateto, 'dateto'),
      room: SihotFieldValidator.validateField(
        ROOMDETAILS?.room,
        'ROOMDETAILS.room',
      ),
      function: parseInt(
        SihotFieldValidator.validateField(
          KEYCARD?.function,
          'KEYCARD.function',
        ),
      ),
      key: KEYCARD?.['ADDITIONAL-OPTIONS']?.['ADDITIONAL-OPTION']?.KEY
        ? SihotFieldValidator.validateField(
            KEYCARD['ADDITIONAL-OPTIONS']['ADDITIONAL-OPTION'].KEY,
            'KEYCARD.ADDITIONAL-OPTIONS.ADDITIONAL-OPTION.KEY',
          )
        : null,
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
   * Handles the create or copy keycard operation
   */
  private async handleCreateOrCopy(
    client: Client,
    notificationDto: SihotKeycardCreateNotificationDto,
  ): Promise<void> {
    // 1. Check if the reservation exists in the omnihub db
    // 2. If it does, get the osaccess reservation id
    // 3. If it doesn't, create the reservation in osaccess and then in omnihub
    // 4. Generate the pin code
    // 5. Notify SIHOT
    // 6. Confirm the notification

    let omnihubReservation: Reservation | null = null;
    let osaccessReservation: any | null = null;

    try {
      // Find the reservation in the omnihub db
      omnihubReservation = await this.getReservation(
        notificationDto.reservationObjectId,
      );
    } catch (error) {
      this.logger.error('Error getting reservation', error);
    }

    if (!omnihubReservation) {
      // Get the rooms from the dto
      const mainRoom = parseInt(notificationDto.room);
      const additionalRooms = notificationDto.suiteRooms?.map(room =>
        parseInt(room),
      );

      let habitacionesIds: number[] = [];

      // Get the habitacionesIds from the osaccess db
      const osaccessMainRoom = await this.getOSAccessHabitacionUseCase.execute({
        instance: client.instanceId,
        apikey: client.osaccessApiKey,
        codigoInterface: mainRoom.toString(),
      });

      if (osaccessMainRoom) {
        habitacionesIds.push(osaccessMainRoom.id);
      }

      if (additionalRooms) {
        for (const room of additionalRooms) {
          const osaccessRoom = await this.getOSAccessHabitacionUseCase.execute({
            instance: client.instanceId,
            apikey: client.osaccessApiKey,
            codigoInterface: room.toString(),
          });

          if (osaccessRoom) {
            habitacionesIds.push(osaccessRoom.id);
          }
        }
      }

      console.log('habitacionesIds', habitacionesIds);

      try {
        // Create a new reservation in the osaccess db
        osaccessReservation = await this.postOSAccessReservaUseCase.execute({
          instance: client.instanceId,
          apikey: client.osaccessApiKey,
          fechaEntrada: notificationDto.datefrom,
          fechaSalida: notificationDto.dateto,
          habitacionesIds,
          areasComunesIds: [],
        });
      } catch (error) {
        this.logger.error('Error creating reservation in osaccess', error);
        throw error;
      }

      console.log('osaccessReservation', osaccessReservation);

      // Create the reservation in the omnihub db
      try {
        omnihubReservation = await this.postReservationUseCase.execute({
          clientId: client.id,
          integrationReservationId: notificationDto.reservationObjectId,
          osaccessReservationId: osaccessReservation.id,
          rawOsaccessResponse: osaccessReservation,
        });
      } catch (error) {
        this.logger.error('Error creating reservation in omnihub', error);
        throw error;
      }
    }

    if (!omnihubReservation) {
      throw new InternalServerErrorException('Failed to create reservation');
    }

    const result = await this.generatePinCode(client, notificationDto);
    if (!result) {
      throw new InternalServerErrorException('Failed to generate PIN code');
    }

    await this.notifySihot(client, notificationDto, result);
  }

  /**
   * Generates a PIN code for the room
   */
  private async generatePinCode(
    client: Client,
    notificationDto: SihotKeycardCreateNotificationDto,
  ): Promise<string> {
    const reservationDto: PostOSAccessReservasGenerateRapPasscodeAndQRDto = {
      instance: client.instanceId,
      apikey: client.osaccessApiKey,
      roomNo: notificationDto.room,
      dateTimeCheckin: this.formatDate(notificationDto.datefrom),
      dateTimeCheckout: this.formatDate(notificationDto.dateto),
    };

    // If this is a suite, add additional rooms
    if (notificationDto.suiteRooms?.length) {
      this.logger.debug(
        `Adding ${notificationDto.suiteRooms.length} suite rooms to the reservation`,
      );

      // Add up to two additional rooms
      if (notificationDto.suiteRooms.length >= 1) {
        reservationDto.additionalRoomNo1 = notificationDto.suiteRooms[0];
      }
      if (notificationDto.suiteRooms.length >= 2) {
        reservationDto.additionalRoomNo2 = notificationDto.suiteRooms[1];
      }

      if (notificationDto.suiteRooms.length > 2) {
        this.logger.warn(
          `More than 2 suite rooms found (${notificationDto.suiteRooms.length}). Only the first 2 will be included.`,
        );
      }
    }

    this.logger.debug(
      `Sending request to OS Access with DTO: ${JSON.stringify(reservationDto)}`,
    );

    const result =
      await this.postOSAccessReservasGenerateRapPasscodeAndQRUseCase.execute(
        reservationDto,
      );
    this.logger.debug(`Generated passcode response: ${JSON.stringify(result)}`);

    if (!result?.passcodes?.length) {
      this.logger.error('No passcodes received from OS Access');
      throw new InternalServerErrorException(
        'No passcodes received from OS Access',
      );
    }

    // Use the first passcode (main room)
    const mainPasscode = result.passcodes[0].passcode;
    this.logger.debug(`Using main room passcode: ${mainPasscode}`);

    // No deberia guardar el pin como reserva, sino como tarjeta huesped...
    //await this.saveReservation(client, notificationDto, result);

    return mainPasscode;
  }

  /**
   * Saves the reservation in the local database
   */
  private async saveReservation(
    client: Client,
    notificationDto: SihotKeycardCreateNotificationDto,
    osaccessResult: any,
  ): Promise<void> {
    try {
      await this.postReservationUseCase.execute({
        clientId: client.id,
        integrationReservationId: notificationDto.reservationObjectId,
        osaccessReservationId: osaccessResult.id,
        rawOsaccessResponse: osaccessResult,
      });
      this.logger.debug(
        `Successfully saved reservation for room ${osaccessResult.roomNo}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to save reservation for room ${osaccessResult.roomNo}`,
        error,
      );
      throw error;
    }
  }

  /**
   * Handles the delete keycard operation
   */
  private async handleDelete(
    client: Client,
    notificationDto: SihotKeycardCreateNotificationDto,
  ): Promise<void> {
    try {
      const omnihubReservation = await this.getReservation(
        notificationDto.reservationObjectId,
      );

      if (!omnihubReservation) {
        throw new NotFoundException('Sihot KeyCard Reservation not found');
      }

      const osaccessReservation = await this.getOSAccessReservaUseCase.execute({
        instance: client.instanceId,
        apikey: client.osaccessApiKey,
        id: omnihubReservation.osaccessReservationId,
      });

      // Cancel all guest cards for the reservation
      for (const tarjetaHuesped of osaccessReservation.tarjetasHuesped) {
        await this.cancelOSAccessGuestCards(client, tarjetaHuesped.id);
      }
    } catch (error) {
      this.logger.debug('Handling delete keycard operation', error);
    }

    await this.notifySihot(client, notificationDto, '');
  }

  /**
   * Gets the reservation from the database
   */
  private async getReservation(
    reservationObjectId: string,
  ): Promise<Reservation> {
    const reservation = await this.getReservationUseCase.execute({
      integrationName: 'sihot',
      integrationReservationId: reservationObjectId,
    });

    /* if (!reservation) {
      throw new NotFoundException('Sihot KeyCard Reservation not found');
    } */

    return reservation;
  }

  /**
   * Cancels the reservation in OS Access
   */
  private async cancelOSAccessGuestCards(
    client: Client,
    osaccessTarjetaHuespedId: number,
  ): Promise<void> {
    await this.putOSAccessTarjetaHuespedPrototypeDesactivarUseCase.execute({
      instance: client.instanceId,
      apikey: client.osaccessApiKey,
      id: osaccessTarjetaHuespedId,
    });
    this.logger.debug('Successfully cancelled reservation in OS Access');
  }

  /**
   * Notifies SIHOT about the keycard operation status
   */
  private async notifySihot(
    client: Client,
    notificationDto: SihotKeycardCreateNotificationDto,
    pinCode: string,
  ): Promise<void> {
    try {
      const securityId = await this.authenticateWithSihot(client);

      // Assign PIN to person
      await this.assignPinToPerson(securityId, notificationDto, pinCode);
      this.logger.debug(
        `Successfully assigned PIN ${pinCode} to person ${notificationDto.personObjectId}`,
      );

      // Confirm notification
      await this.confirmNotification(securityId, notificationDto.taskId);
      this.logger.debug(
        `Successfully confirmed notification for task ${notificationDto.taskId}`,
      );
    } catch (error) {
      this.logger.error('Error notifying SIHOT', error);
      await this.notifySihotError(
        client,
        notificationDto.taskId,
        error.message || 'Unknown error',
      );
      throw error;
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
   * Formats a date string to YYYY-MM-DD format for SIHOT
   */
  private formatDateForSihot(dateInput: string): string {
    const date = new Date(dateInput);
    return date.toISOString().split('T')[0];
  }

  /**
   * Assigns a PIN code to a person in SIHOT
   */
  private async assignPinToPerson(
    securityId: string,
    notificationDto: SihotKeycardCreateNotificationDto,
    pinCode: string,
  ): Promise<void> {
    this.logger.debug(
      `Attempting to assign PIN ${pinCode} to person ${notificationDto.personObjectId}`,
    );
    this.logger.debug(`Security ID: ${securityId}`);
    this.logger.debug(`Valid until date: ${notificationDto.dateto}`);

    try {
      await this.postSihotSPersonRoompinAssignV001RequestUseCase.execute({
        securityId,
        personObjId: notificationDto.personObjectId,
        pin: pinCode,
        pinValidUntilDate: this.formatDateForSihot(notificationDto.dateto),
      });

      this.logger.debug('Successfully assigned PIN to person');
    } catch (error) {
      this.logger.error('Failed to assign PIN to person', {
        error: error.message,
        stack: error.stack,
        securityId,
        personObjId: notificationDto.personObjectId,
        pin: pinCode,
        validUntilDate: notificationDto.dateto,
      });
      throw new Error(
        `Failed to assign PIN to person in SIHOT: ${error.message}`,
      );
    }
  }

  /**
   * Confirms the notification to SIHOT
   */
  private async confirmNotification(
    securityId: string,
    taskId: string,
  ): Promise<void> {
    await this.postSihotSNotificationConfirmV001RequestUseCase.execute({
      securityId,
      taskObjId: taskId,
    });
    this.logger.debug('Successfully confirmed notification');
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
   */
  private formatDate(dateInput: string): string {
    const date = new Date(dateInput);
    return date.toISOString();
  }
}
