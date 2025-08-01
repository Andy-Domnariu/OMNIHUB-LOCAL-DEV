import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Reservation } from '../../reservation/entities/reservation.entity';

@Entity()
export class Client {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  /* TIMESTAMPS */

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  /* RELATIONS */

  @OneToMany(() => Reservation, reservation => reservation.client)
  reservations: Reservation[];

  /* PROPERTIES */

  @Column({ unique: true })
  osadminId: number;

  @Column({ nullable: true })
  instanceId: string;

  @Column({ nullable: true })
  osaccessApiKey: string;

  @Column({ nullable: true })
  integrationName: string; // ["sihot", "cloudbeds"]

  @Column({ nullable: true })
  integrationId: string; // Sihot: hotelId

  @Column({ nullable: true })
  integrationUser: string; // Sihot: user

  @Column({ nullable: true })
  integrationPassword: string; // Sihot: password

  @Column({ nullable: true })
  integrationProduct: string; // Sihot: product

  @Column({ nullable: true })
  integrationApiKey: string; // Cloudbeds?

  @Column({ nullable: true })
  plantillaPasscodeId: number; // OSAccess: plantillaId
}
