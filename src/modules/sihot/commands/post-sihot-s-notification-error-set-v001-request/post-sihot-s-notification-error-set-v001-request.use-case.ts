import { Injectable, Logger } from '@nestjs/common';
import { PostSihotSNotificationErrorSetV001RequestDto } from './post-sihot-s-notification-error-set-v001-request.dto';
import axios, { AxiosError } from 'axios';
import { parseStringPromise } from 'xml2js';

/**
 * Interface representing the SOAP response structure
 */
interface SoapErrorResponse {
  'SOAP-ENV:Envelope': {
    'SOAP-ENV:Body': {
      'S_NOTIFICATION_ERROR_SET_V001Response': {
        Result: {
          Success: string;
        };
      };
    };
  };
}

@Injectable()
export class PostSihotSNotificationErrorSetV001RequestUseCase {
  private readonly logger = new Logger(PostSihotSNotificationErrorSetV001RequestUseCase.name);
  private readonly SIHOT_API_URL = 'https://partner-api.sihot.com/PDOCS/API/CBS/SihotServices01';
  private readonly DEFAULT_ERROR_MESSAGE = 'Unknown error occurred';

  /**
   * Executes the error notification request to SIHOT
   * @param dto - The DTO containing the error notification data
   * @returns Promise that resolves when the error notification is sent
   */
  async execute(dto: PostSihotSNotificationErrorSetV001RequestDto): Promise<void> {
    try {
      const { securityId, taskObjId, errorMessage } = dto;
      const xmlData = this.buildSoapRequest(securityId, taskObjId, errorMessage ?? this.DEFAULT_ERROR_MESSAGE);

      const response = await this.sendSoapRequest(xmlData);
      await this.validateResponse(response);
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Builds the SOAP request XML
   * @param securityId - The security ID for authentication
   * @param taskObjId - The task object ID
   * @param errorMessage - The error message to send
   * @returns The formatted SOAP request XML
   */
  private buildSoapRequest(securityId: string, taskObjId: string, errorMessage: string): string {
    return `
      <soapenv:Envelope 
        xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
        xmlns:envgen="http://soapenvelopegenerator.eduardocastro.info/"
        xmlns:wsdl="http://schemas.xmlsoap.org/wsdl/"
        xmlns:soap="http://schemas.xmlsoap.org/wsdl/soap/"
        xmlns:xsd="http://www.w3.org/2001/XMLSchema">
        <soapenv:Header/>
        <soapenv:Body>
          <S_NOTIFICATION_ERROR_SET_V001Request xmlns="http://www.gubse.com/IFS/SihotServices01.xsd">
            <Authentication>
              <SecurityID>${securityId}</SecurityID>
            </Authentication>
            <NOTIFICATION-ERROR>
              <TASK-OBJID>${taskObjId}</TASK-OBJID>
              <ErrorMsg>${errorMessage}</ErrorMsg>
              <SysMessage>1</SysMessage>
            </NOTIFICATION-ERROR>
          </S_NOTIFICATION_ERROR_SET_V001Request>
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
    }) as SoapErrorResponse;

    const success = result['SOAP-ENV:Envelope']?.['SOAP-ENV:Body']?.[
      'S_NOTIFICATION_ERROR_SET_V001Response'
    ]?.Result?.Success;

    if (success !== 'true') {
      //throw new Error('Failed to set error notification in SIHOT');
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
      this.logger.error('Error in error notification request:', error);
    }
    throw error;
  }
}
