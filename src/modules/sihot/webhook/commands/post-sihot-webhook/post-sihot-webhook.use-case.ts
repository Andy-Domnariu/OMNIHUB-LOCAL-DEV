import { Injectable, Logger } from '@nestjs/common';
import { XmlToJsonConverter } from 'src/lib/utils/xml-to-json-converter/xml-to-json-converter';
import { HandleSihotKeycardCreatePushV003Dto, HandleSihotKeycardCreatePushV003UseCase } from '../../handlers/handle-sihot-keycard-create-push-v003/handle-sihot-keycard-create-push-v003.use-case';
import { HandleSihotCiRoomPushV003UseCase } from '../../handlers/handle-sihot-ci-room-push-v003/handle-sihot-ci-room-push-v003.use-case';
import { HandleSihotCORoomPushV002Dto, HandleSihotCoRoomPushV002UseCase } from '../../handlers/handle-sihot-co-room-push-v002/handle-sihot-co-room-push-v002.use-case';
import { HandleSihotCiRoomPushV003Dto } from '../../handlers/handle-sihot-ci-room-push-v003/handle-sihot-ci-room-push-v003.use-case';
import { HandleSihotRMRoomPushV004Dto, HandleSihotRMRoomPushV004UseCase } from '../../handlers/handle-sihot-rm-room-push-v004/handle-sihot-rm-room-push-v004.use-case';
interface SoapResponse {
  notificationType: string;
}

interface NotificationHandler {
  execute: (data: unknown) => Promise<void>;
}

@Injectable()
export class PostSihotWebhookUseCase {
  private readonly logger = new Logger(PostSihotWebhookUseCase.name);
  private readonly xmlToJsonConverter = new XmlToJsonConverter();

  constructor(
    private readonly handleSihotKeycardCreatePushV003UseCase: HandleSihotKeycardCreatePushV003UseCase,
    private readonly handleSihotCiRoomPushV003UseCase: HandleSihotCiRoomPushV003UseCase,
    private readonly handleSihotCoRoomPushV002UseCase: HandleSihotCoRoomPushV002UseCase,
    private readonly handleSihotRMRoomPushV004UseCase: HandleSihotRMRoomPushV004UseCase,
  ) { }

  /**
   * Processes incoming SIHOT webhook requests
   * @param postSihotWebhookDto - XML string containing the webhook data
   * @returns XML string containing the SOAP response
   */
  async execute(postSihotWebhookDto: string): Promise<string> {
    try {
      this.logger.log('Processing incoming SIHOT webhook message');

      const json = await this.xmlToJsonConverter.convert(postSihotWebhookDto);
      const body = json?.Envelope?.Body;

      if (!body) {
        this.logger.warn('Webhook received without SOAP Body');
        return this.buildSoapResponse({
          notificationType: 'Unknown',
        });
      }

      const handlers: Record<string, NotificationHandler> = {
        S_KEYCARD_CREATE_PUSH_V003Notification: {
          execute: async (data) => {
            await this.handleSihotKeycardCreatePushV003UseCase.execute(data as HandleSihotKeycardCreatePushV003Dto);
          }
        },
        S_CI_ROOM_PUSH_V003Notification: {
          execute: async (data) => {
            await this.handleSihotCiRoomPushV003UseCase.execute(data as HandleSihotCiRoomPushV003Dto);
          }
        },
        S_CO_ROOM_PUSH_V002Notification: {
          execute: async (data) => {
            await this.handleSihotCoRoomPushV002UseCase.execute(data as HandleSihotCORoomPushV002Dto);
          }
        },
        S_RM_ROOM_PUSH_V004Notification: {
          execute: async (data) => {
            await this.handleSihotRMRoomPushV004UseCase.execute(data as HandleSihotRMRoomPushV004Dto);
          }
        },
      };

      const notificationType = Object.keys(body).find((key) => key in handlers);

      if (!notificationType) {
        this.logger.warn(`Unsupported notification type ${JSON.stringify(body)}`);
        return this.buildSoapResponse({
          notificationType: 'Unknown',
        });
      }

      const handler = handlers[notificationType];
      const notificationData = body[notificationType];

      await handler.execute(notificationData);

      return this.buildSoapResponse({
        notificationType,
      });
    } catch (error) {
      this.logger.error(
        `Error processing webhook: ${error.message}`,
        error.stack,
      );
      return this.buildSoapResponse({
        notificationType: 'Unknown',
      });
    }
  }

  /**
   * Builds a SOAP response XML string
   * @param params - Response parameters
   * @returns Formatted SOAP response XML string
   */
  private buildSoapResponse({
    notificationType,
  }: SoapResponse): string {
    const baseName = notificationType?.replace(/Notification$/, '') || 'Unknown';

    return `
  <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                    xmlns:envgen="http://soapenvelopegenerator.eduardocastro.info/"
                    xmlns:wsdl="http://schemas.xmlsoap.org/wsdl/"
                    xmlns:soap="http://schemas.xmlsoap.org/wsdl/soap/"
                    xmlns:xsd="http://www.w3.org/2001/XMLSchema">
    <soapenv:Header/>
    <soapenv:Body>
      <${baseName}Response xmlns="PushNotifications">
        <${baseName}Result>
          <Success>true</Success>
        </${baseName}Result>
      </${baseName}Response>
    </soapenv:Body>
  </soapenv:Envelope>
  `.trim();
  }
}
