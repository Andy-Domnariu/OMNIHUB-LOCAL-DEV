import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
} from 'typeorm';
import { Client } from '../../client/entities/client.entity';

@Entity()
export class Reservation {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  /* TIMESTAMPS */

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  /* RELATIONS */

  @ManyToOne(() => Client, client => client.reservations)
  client: Client;

  /* PROPERTIES */

  @Column()
  integrationName: string; // ["sihot"].

  @Column()
  integrationReservationId: string; // Sihot reservationObjectId.

  @Column()
  osaccessReservationId: number;

  @Column()
  rawOsaccessResponse: string;
}
