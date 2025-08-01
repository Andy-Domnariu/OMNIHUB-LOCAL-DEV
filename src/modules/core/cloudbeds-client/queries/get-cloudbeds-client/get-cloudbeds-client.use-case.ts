import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { GetCloudbedsClientDto } from './get-cloudbeds-client.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CloudbedsClient } from '../../entities/cloudbeds-client.entity';

@Injectable()
export class GetCloudbedsClientUseCase {
  constructor(
    @InjectRepository(CloudbedsClient)
    private readonly clientRepository: Repository<CloudbedsClient>,
  ) { }

  async execute(getCloudbedsClientDto: GetCloudbedsClientDto): Promise<CloudbedsClient> {
    try {
      //console.log('getCloudbedsClientDto', getCloudbedsClientDto);

      const { id, osaccessSubdomain, cloudbedsPropertyId } = getCloudbedsClientDto;

      if (!id && !osaccessSubdomain && !cloudbedsPropertyId) {
        throw new BadRequestException('No identificator given.');
      }

      let client: CloudbedsClient | null = null;

      if (id) {
        client = await this.clientRepository.findOne({
          where: { id: id },
        });
      }

      if (osaccessSubdomain) {
        client = await this.clientRepository.findOne({
          where: { osaccessSubdomain: osaccessSubdomain },
        });
      }

      if (cloudbedsPropertyId) {
        client = await this.clientRepository.findOne({
          where: {
            cloudbedsPropertyId: cloudbedsPropertyId,
          },
        });
      }

      if (!client) {
        throw new NotFoundException('Cliente no encontrado.');
      }

      return client;
    } catch (error) {
      throw error;
    }
  }
}
