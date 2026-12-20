import { JsonCarRepository } from '@/api/json/carRepository';

describe('JsonCarRepository', () => {
  const repository = new JsonCarRepository();

  it('lists all cars from the fixture', async () => {
    const cars = await repository.listCars();
    expect(cars.length).toBeGreaterThan(0);
  });

  it('gets a car by id', async () => {
    const [first] = await repository.listCars();
    const found = await repository.getCar(first.id);
    expect(found?.id).toBe(first.id);
  });

  it('returns undefined for an unknown id', async () => {
    const found = await repository.getCar('does-not-exist');
    expect(found).toBeUndefined();
  });

  it('filters by pickup location using every available pickup option', async () => {
    const cars = await repository.listCars({ locationId: 'loc-aarhus-station' });
    expect(cars.map((car) => car.id).sort()).toEqual(['car-3', 'car-5', 'car-6']);
  });

  it('filters by drop-off location', async () => {
    const cars = await repository.listCars({ dropoffLocationId: 'loc-cph-airport' });
    expect(cars.map((car) => car.id).sort()).toEqual(['car-1', 'car-2', 'car-3', 'car-5', 'car-6']);
  });

  it('allows returning every car at each of its pick-up locations', async () => {
    const cars = await repository.listCars();
    for (const car of cars) {
      for (const locationId of car.pickupLocationIds) {
        expect(car.dropoffLocationIds).toContain(locationId);
      }
    }
  });

  it('filters by type', async () => {
    const suvs = await repository.listCars({ type: 'suv' });
    expect(suvs.every((car) => car.type === 'suv')).toBe(true);
  });

  it('filters by maximum price per day', async () => {
    const cars = await repository.listCars({ maxPricePerDay: 40 });
    expect(cars.map((car) => car.id)).toEqual(['car-1', 'car-6']);
  });

  it('combines pickup, drop-off, type and maximum price filters', async () => {
    const cars = await repository.listCars({
      locationId: 'loc-aarhus-station',
      dropoffLocationId: 'loc-odense-centre',
      type: 'suv',
      maxPricePerDay: 80,
    });
    expect(cars.map((car) => car.id)).toEqual(['car-3']);
  });

  it('sorts by price ascending', async () => {
    const cars = await repository.listCars(undefined, 'price-asc');
    const prices = cars.map((car) => car.pricePerDay);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });
});
