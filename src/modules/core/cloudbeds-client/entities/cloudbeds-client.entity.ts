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
export class CloudbedsClient {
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

   @Column({ nullable: true })
   osaccessSubdomain: string;

   @Column({ nullable: true })
   osaccessApiKey: string;

   @Column({ nullable: true })
   cloudbedsPropertyId: string;

   @Column({ nullable: true })
   cloudbedsApiKey: string;

   @Column({ nullable: true })
   cloudbedsToken: string;

   @Column({ nullable: true })
   osaccessPlantillaPasscodeId: number; // OSAccess: plantillaId
}
