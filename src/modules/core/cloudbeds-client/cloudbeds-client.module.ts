import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CloudbedsClient } from './entities/cloudbeds-client.entity';
import { GetCloudbedsClientController } from './queries/get-cloudbeds-client/get-cloudbeds-client.controller';
import { GetCloudbedsClientUseCase } from './queries/get-cloudbeds-client/get-cloudbeds-client.use-case';

@Module({
   imports: [TypeOrmModule.forFeature([CloudbedsClient])],
   controllers: [GetCloudbedsClientController],
   providers: [GetCloudbedsClientUseCase],
   exports: [GetCloudbedsClientUseCase],
})
export class CloudbedsClientModule { }