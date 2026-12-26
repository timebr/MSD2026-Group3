import type { Car } from '@/models/car';

type CarLocations = Pick<Car, 'locationId' | 'pickupLocationIds' | 'dropoffLocationIds'>;

export function resolveBookingLocations(
  car: CarLocations,
  requested: { pickupLocationId?: string; dropoffLocationId?: string } = {},
): { pickupLocationId: string; dropoffLocationId: string } {
  const pickupLocationId =
    requested.pickupLocationId && car.pickupLocationIds.includes(requested.pickupLocationId)
      ? requested.pickupLocationId
      : (car.pickupLocationIds[0] ?? car.locationId);

  const dropoffLocationId =
    requested.dropoffLocationId && car.dropoffLocationIds.includes(requested.dropoffLocationId)
      ? requested.dropoffLocationId
      : car.dropoffLocationIds.includes(pickupLocationId)
        ? pickupLocationId
        : (car.dropoffLocationIds[0] ?? pickupLocationId);

  return { pickupLocationId, dropoffLocationId };
}
