import { SEED_VEHICLES } from './vehicles'

/** Pages préparées à l'avance : un site statique ne peut pas en créer à la demande. */
export const VEHICLE_IDS = SEED_VEHICLES.map((_, i) => String(i + 1))
export const APPLICATION_IDS = Array.from({ length: 40 }, (_, i) => String(i + 1))
