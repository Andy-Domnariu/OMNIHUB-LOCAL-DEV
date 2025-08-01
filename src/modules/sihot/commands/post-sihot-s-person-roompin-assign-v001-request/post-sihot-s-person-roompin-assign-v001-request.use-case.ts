import { Injectable, Logger } from '@nestjs/common';
import { PostSihotSPersonRoompinAssignV001RequestDto } from './post-sihot-s-person-roompin-assign-v001-request.dto';
import axios, { AxiosError } from 'axios';
import { parseStringPromise } from 'xml2js';

/**
 * Interface representing the SOAP response structure
 */
interface SoapPinAssignResponse {
  'SOAP-ENV:Envelope': {
    'SOAP-ENV:Body': {
      'S_PERSON_ROOMPIN_ASSIGN_V001Response': {
        Result: {
          Success: string;
        };
      };
    };
  };
}

@Injectable()
export class PostSihotSPersonRoompinAssignV001RequestUseCase {
  private readonly logger = new Logger(PostSihotSPersonRoompinAssignV001RequestUseCase.name);
  private readonly SIHOT_API_URL = 'https://partner-api.sihot.com/PDOCS/API/CBS/SihotServices01';

  /**
   * Executes the PIN assignment request to SIHOT
   * @param dto - The DTO containing the PIN assignment data
   * @returns Promise that resolves when the PIN is assigned
   */
  async execute(dto: PostSihotSPersonRoompinAssignV001RequestDto): Promise<void> {
    try {
      const { securityId, personObjId, pin, pinValidUntilDate } = dto;
      const xmlData = this.buildSoapRequest(securityId, personObjId, pin, pinValidUntilDate);

      const response = await this.sendSoapRequest(xmlData);
      await this.validateResponse(response);
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Builds the SOAP request XML for PIN assignment
   * @param securityId - The security ID for authentication
   * @param personObjId - The person object ID
   * @param pin - The PIN code to assign
   * @param pinValidUntilDate - The expiration date for the PIN
   * @returns The formatted SOAP request XML
   */
  private buildSoapRequest(
    securityId: string,
    personObjId: string,
    pin: string,
    pinValidUntilDate: string,
  ): string {
    return `
      <soapenv:Envelope 
        xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
        xmlns:envgen="http://soapenvelopegenerator.eduardocastro.info/"
        xmlns:wsdl="http://schemas.xmlsoap.org/wsdl/"
        xmlns:soap="http://schemas.xmlsoap.org/wsdl/soap/"
        xmlns:xsd="http://www.w3.org/2001/XMLSchema">
        <soapenv:Header/>
        <soapenv:Body>
          <S_PERSON_ROOMPIN_ASSIGN_V001Request xmlns="http://www.gubse.com/IFS/SihotServices01.xsd">
            <Authentication>
              <SecurityID>${securityId}</SecurityID>
            </Authentication>
            <PERSON>
              <PERSON-OBJID>${personObjId}</PERSON-OBJID>
              <ROOM>
                <pin>${pin}</pin>
                <pinValidUntilDate>${pinValidUntilDate}</pinValidUntilDate>
              </ROOM>
            </PERSON>
          </S_PERSON_ROOMPIN_ASSIGN_V001Request>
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
    //this.logger.debug('Raw SOAP response:', response.data);

    const result = await parseStringPromise(response.data, {
      explicitArray: false,
    }) as SoapPinAssignResponse;

    //this.logger.debug('Parsed SOAP response:', JSON.stringify(result, null, 2));

    const success = result['SOAP-ENV:Envelope']?.['SOAP-ENV:Body']?.[
      'S_PERSON_ROOMPIN_ASSIGN_V001Response'
    ]?.Result?.Success;

    //this.logger.debug('Success value:', success);

    if (success !== 'true') {
      //this.logger.error('PIN assignment failed. Response:', {
      //  success,
      //  fullResponse: result
      //});
      throw new Error('Failed to assign PIN to person in SIHOT');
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
      this.logger.error('Error in PIN assignment request:', error);
    }
    throw error;
  }
}
