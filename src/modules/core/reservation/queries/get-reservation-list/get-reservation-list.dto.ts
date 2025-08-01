import { IsString } from "class-validator";

import { Type } from "class-transformer";

import { IsNumber } from "class-validator";

import { IsOptional } from "class-validator";

export class GetReservationListDto {
    @IsOptional()
    @Type(() => Number)
    @IsNumber({}, { each: true })
    ids?: number[] | null;

    @IsOptional()
    @IsString()
    integrationName?: string; // ["sihot"]

    @IsOptional()
    @IsString()
    integrationReservationId?: string; // Sihot reservationObjectId.

    @IsOptional()
    @Type(() => Number)
    @IsNumber({}, { each: true })
    osaccessReservationIds?: number[] | null;
}   