import { Injectable } from '@nestjs/common';
import { PostClientDto } from './post-client.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Client } from '../../entities/client.entity';

@Injectable()
export class PostClientUseCase {
  constructor(
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
    //private readonly getClientUseCase: GetClientUseCase,
  ) {}

  async execute(postClientDto: PostClientDto): Promise<any> {
    try {
      // Aqui creamos un modelo temporal.
      const createdClient = this.clientRepository.create(postClientDto);

      // Aqui se guarda en la base de datos el modelo temporal.
      const savedClient = await this.clientRepository.save(createdClient);

      return savedClient;
    } catch (error) {
      throw error;
    }
  }
}
