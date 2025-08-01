import { BadRequestException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { PostSihotSAutenticateV003RequestDto } from './post-sihot-s-authenticate-v003-request.dto';
import axios, { AxiosError } from 'axios';
import { parseStringPromise } from 'xml2js';

/**
 * Interface representing the SOAP response structure
 */
interface SoapAuthResponse {
  'SOAP-ENV:Envelope': {
    'SOAP-ENV:Body': {
      'S_AUTHENTICATE_V003Response': {
        Authentication?: {
          SecurityID: string;
        };
        Result?: {
          Success: string;
          ErrorMsg: string;
          'MSG-LIST': {
            'MSG-ENTRY': Array<{
              'MSG-LEVEL': string;
              'MSG-CLASS': string;
              'MSG-NO': string;
              'MSG-TEXT': string;
              'MSG-ENTRY-PARAM-LIST'?: {
                PARAM: Array<{
                  INDEX: string;
                  VALUE: string;
                }>;
              };
              'MSG-COMMENT'?: string;
            }>;
          };
        };
      };
    };
  };
}

/**
 * Interface for the authentication response
 */
interface AuthResponse {
  securityId: string;
}

@Injectable()
export class PostSihotSAutenticateV003RequestUseCase {
  private readonly logger = new Logger(PostSihotSAutenticateV003RequestUseCase.name);
  private readonly SIHOT_API_URL = 'https://partner-api.sihot.com/PDOCS/API/CBS/SihotServices01';

  /**
   * Executes the authentication request to SIHOT
   * @param dto - The DTO containing the authentication data
   * @returns Promise that resolves with the security ID
   * @throws BadRequestException if required fields are missing
   */
  async execute(dto: PostSihotSAutenticateV003RequestDto): Promise<AuthResponse> {
    try {
      this.validateDto(dto);
      const { user, password, hotel, product } = dto;

      const xmlData = this.buildSoapRequest(user, password, hotel, product);
      const response = await this.sendSoapRequest(xmlData);
      const securityId = await this.validateResponse(response);

      return { securityId };
    } catch (error) {
      this.logger.error('Error in authentication request:', error);

      // Si es un error de autenticación, lanzar UnauthorizedException
      if (error instanceof Error && error.message.includes('Authentication failed')) {
        throw new UnauthorizedException(error.message);
      }

      // Para otros errores, lanzar BadRequestException
      throw new BadRequestException(error instanceof Error ? error.message : 'Authentication request failed');
    }
  }

  /**
   * Validates the DTO for required fields
   * @param dto - The DTO to validate
   * @throws BadRequestException if any required field is missing
   */
  private validateDto(dto: PostSihotSAutenticateV003RequestDto): void {
    const { user, password, hotel, product } = dto;
    if (!user || !password || !hotel || !product) {
      throw new BadRequestException('Missing required authentication fields');
    }
  }

  /**
   * Builds the SOAP request XML for authentication
   * @param user - The user name
   * @param password - The user password
   * @param hotel - The hotel identifier
   * @param product - The product identifier
   * @returns The formatted SOAP request XML
   */
  private buildSoapRequest(
    user: string,
    password: string,
    hotel: string,
    product: string,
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
          <S_AUTHENTICATE_V003Request xmlns="http://www.gubse.com/IFS/SihotServices01.xsd">
            <AuthenticationInfos>
              <user>${user}</user>
              <password>${password}</password>
              <hotel>${hotel}</hotel>
              <product>${product}</product>
            </AuthenticationInfos>
          </S_AUTHENTICATE_V003Request>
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
   * Validates the SOAP response and extracts the security ID
   * @param response - The API response
   * @returns The security ID from the response
   * @throws Error if the response is invalid or authentication failed
   */
  private async validateResponse(response: any): Promise<string> {
    const result = await parseStringPromise(response.data, {
      explicitArray: false,
    }) as SoapAuthResponse;

    const responseBody = result['SOAP-ENV:Envelope']?.['SOAP-ENV:Body']?.['S_AUTHENTICATE_V003Response'];

    // Si hay un resultado de error
    if (responseBody?.Result) {
      const result = responseBody.Result;
      if (result.Success === 'false') {
        // Buscar el mensaje de error más específico en MSG-LIST
        const errorMessages = result['MSG-LIST']?.['MSG-ENTRY'];
        if (Array.isArray(errorMessages)) {
          // Buscar el mensaje de error más relevante
          const errorMessage = errorMessages.find(msg =>
            msg['MSG-TEXT']?.includes('Validity date') ||
            msg['MSG-TEXT']?.includes('expired')
          )?.['MSG-TEXT'] || result.ErrorMsg;

          throw new Error(`Authentication failed: ${errorMessage}`);
        }
        throw new Error(`Authentication failed: ${result.ErrorMsg}`);
      }
    }

    const securityId = responseBody?.Authentication?.SecurityID;
    if (!securityId) {
      throw new Error('Authentication failed: No security ID received');
    }

    return securityId;
  }

  /**
   * Handles errors that occur during the request
   * @param error - The error that occurred
   * @throws The original error for upstream handling
   */
  private handleError(error: unknown): never {
    if (error instanceof AxiosError) {
      this.logger.error('SOAP authentication request failed:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      });

      // Si es un error de autenticación, lanzar UnauthorizedException
      if (error.response?.status === 401 ||
        (error.response?.data && typeof error.response.data === 'string' &&
          error.response.data.includes('Authentication failed'))) {
        throw new UnauthorizedException('Authentication failed: Invalid credentials');
      }
    }

    // Para otros errores, lanzar BadRequestException
    throw new BadRequestException(
      error instanceof Error ? error.message : 'Authentication request failed'
    );
  }
}
