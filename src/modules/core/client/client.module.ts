import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Client } from './entities/client.entity';
import { PostClientController } from './commands/post-client/post-client.controller';
import { PostClientUseCase } from './commands/post-client/post-client.use-case';
import { GetClientController } from './queries/get-client/get-client.controller';
import { GetClientUseCase } from './queries/get-client/get-client.use-case';

@Module({
  imports: [TypeOrmModule.forFeature([Client])],
  controllers: [PostClientController, GetClientController],
  providers: [PostClientUseCase, GetClientUseCase],
  exports: [PostClientUseCase, GetClientUseCase],
})
export class ClientModule {}
