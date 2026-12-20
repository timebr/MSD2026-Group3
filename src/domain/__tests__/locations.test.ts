import { resolveBookingLocations } from '@/domain/locations';

const car = {
  locationId: 'loc-legacy',
  pickupLocationIds: ['loc-pickup-a', 'loc-pickup-b'],
  dropoffLocationIds: ['loc-dropoff-a', 'loc-pickup-a'],
};

describe('resolveBookingLocations', () => {
  it('uses requested locations when they are allowed for the car', () => {
    expect(
      resolveBookingLocations(car, {
        pickupLocationId: 'loc-pickup-b',
        dropoffLocationId: 'loc-dropoff-a',
      }),
    ).toEqual({ pickupLocationId: 'loc-pickup-b', dropoffLocationId: 'loc-dropoff-a' });
  });

  it('falls back when requested locations are not allowed', () => {
    expect(
      resolveBookingLocations(car, {
        pickupLocationId: 'loc-missing',
        dropoffLocationId: 'loc-missing',
      }),
    ).toEqual({ pickupLocationId: 'loc-pickup-a', dropoffLocationId: 'loc-pickup-a' });
  });

  it('defaults drop-off to pickup when pickup is an allowed drop-off location', () => {
    expect(resolveBookingLocations(car, { pickupLocationId: 'loc-pickup-a' })).toEqual({
      pickupLocationId: 'loc-pickup-a',
      dropoffLocationId: 'loc-pickup-a',
    });
  });

  it('falls back to the first drop-off when pickup cannot be used as drop-off', () => {
    expect(resolveBookingLocations(car, { pickupLocationId: 'loc-pickup-b' })).toEqual({
      pickupLocationId: 'loc-pickup-b',
      dropoffLocationId: 'loc-dropoff-a',
    });
  });

  it('uses legacy locationId when pickup locations are missing', () => {
    expect(
      resolveBookingLocations(
        { locationId: 'loc-legacy', pickupLocationIds: [], dropoffLocationIds: [] },
        {},
      ),
    ).toEqual({ pickupLocationId: 'loc-legacy', dropoffLocationId: 'loc-legacy' });
  });
});
