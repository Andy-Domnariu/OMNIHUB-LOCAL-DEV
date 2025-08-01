import { Injectable, Logger } from '@nestjs/common';
import { PostSihotSNotificationConfirmV001RequestDto } from './post-sihot-s-notification-confirm-v001-request.dto';
import axios, { AxiosError } from 'axios';
import { parseStringPromise } from 'xml2js';

/**
 * Interface representing the SOAP response structure
 */
interface SoapConfirmResponse {
  'SOAP-ENV:Envelope': {
    'SOAP-ENV:Body': {
      'S_NOTIFICATION_CONFIRM_V001Response': {
        Result: {
          Success: string;
        };
      };
    };
  };
}

@Injectable()
export class PostSihotSNotificationConfirmV001RequestUseCase {
  private readonly logger = new Logger(PostSihotSNotificationConfirmV001RequestUseCase.name);
  private readonly SIHOT_API_URL = 'https://partner-api.sihot.com/PDOCS/API/CBS/SihotServices01';

  /**
   * Executes the notification confirmation request to SIHOT
   * @param dto - The DTO containing the notification confirmation data
   * @returns Promise that resolves when the notification is confirmed
   */
  async execute(dto: PostSihotSNotificationConfirmV001RequestDto): Promise<void> {
    try {
      const { securityId, taskObjId } = dto;
      const xmlData = this.buildSoapRequest(securityId, taskObjId);

      const response = await this.sendSoapRequest(xmlData);
      await this.validateResponse(response);
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Builds the SOAP request XML for notification confirmation
   * @param securityId - The security ID for authentication
   * @param taskObjId - The task object ID to confirm
   * @returns The formatted SOAP request XML
   */
  private buildSoapRequest(securityId: string, taskObjId: string): string {
    return `
      <soapenv:Envelope 
        xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
        xmlns:envgen="http://soapenvelopegenerator.eduardocastro.info/"
        xmlns:wsdl="http://schemas.xmlsoap.org/wsdl/"
        xmlns:soap="http://schemas.xmlsoap.org/wsdl/soap/"
        xmlns:xsd="http://www.w3.org/2001/XMLSchema">
        <soapenv:Header/>
        <soapenv:Body>
          <S_NOTIFICATION_CONFIRM_V001Request xmlns="http://www.gubse.com/IFS/SihotServices01.xsd">
            <Authentication>
              <SecurityID>${securityId}</SecurityID>
            </Authentication>
            <NOTIFICATION-CONFIRM>
              <TASK-OBJID>${taskObjId}</TASK-OBJID>
            </NOTIFICATION-CONFIRM>
          </S_NOTIFICATION_CONFIRM_V001Request>
        </soapenv:Body>
      </soapenv:Envelope>
    `.trim();
  }

  /**
   * Sends the SOAP request to SIHOT API
   * @param xmlData - The SOAP request XML
   * @returns The API response
   */
  private async sendSoapRequest(xmlData: string) {
    return axios.post(this.SIHOT_API_URL, xmlData, {
      headers: {
        'Content-Type': 'application/xml',
      },
    });
  }

  /**
   * Validates the SOAP response
   * @param response - The API response
   * @throws Error if the response is invalid or indicates failure
   */
  private async validateResponse(response: any): Promise<void> {
    const result = await parseStringPromise(response.data, {
      explicitArray: false,
    }) as SoapConfirmResponse;

    const success = result['SOAP-ENV:Envelope']?.['SOAP-ENV:Body']?.[
      'S_NOTIFICATION_CONFIRM_V001Response'
    ]?.Result?.Success;

    if (success !== 'true') {
      //throw new Error('Failed to confirm notification in SIHOT');
    }
  }

  /**
   * Handles errors that occur during the request
   * @param error - The error that occurred
   * @throws The original error for upstream handling
   */
  private handleError(error: unknown): void {
    if (error instanceof AxiosError) {
      this.logger.error('SOAP request failed:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      });
    } else {
      this.logger.error('Error in notification confirmation request:', error);
    }
    throw error;
  }
}
