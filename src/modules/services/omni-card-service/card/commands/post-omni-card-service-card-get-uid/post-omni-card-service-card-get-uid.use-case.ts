import { Injectable, } from '@nestjs/common';

@Injectable()
export class PostOmniCardServiceCardGetUidUseCase {
    constructor() { }

    async execute(
        postOmniCardServiceCardGetUidDto: any,): Promise<any> {

        console.log('postOmniCardServiceCardGetUidDto', postOmniCardServiceCardGetUidDto);
        return { message: 'UID recibido correctamente', data: postOmniCardServiceCardGetUidDto };
    }
}