import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { GetClientDto } from './get-client.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Client } from '../../entities/client.entity';

@Injectable()
export class GetClientUseCase {
  constructor(
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
  ) { }

  async execute(getClientDto: GetClientDto): Promise<Client> {
    try {
      //console.log('getClientDto', getClientDto);

      const { id, osadminId, integrationName, integrationId } = getClientDto;

      if (!id && !osadminId && !integrationName) {
        throw new BadRequestException('No identificator given.');
      }

      let client: Client | null = null;

      if (id) {
        client = await this.clientRepository.findOne({
          where: { id: id },
        });
      }

      if (osadminId) {
        client = await this.clientRepository.findOne({
          where: { osadminId: osadminId },
        });
      }

      if (integrationName && integrationId) {
        client = await this.clientRepository.findOne({
          where: {
            integrationName: integrationName,
            integrationId: integrationId,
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
