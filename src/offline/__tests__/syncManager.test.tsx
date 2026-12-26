import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClientProvider } from '@tanstack/react-query';
import { cleanup, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { bookingRepository } from '@/api';
import { queryClient } from '@/api/queryClient';
import { useCreateBooking, useSyncStatus } from '@/hooks/use-bookings';
import type { CreateBookingInput } from '@/models/booking';
import { requestSync, setSimulateSyncFailure, syncPendingBookings } from '@/offline/syncManager';

const input: CreateBookingInput = {
  userId: 'user-1',
  carId: 'car-1',
  pickupLocationId: 'loc-a',
  dropoffLocationId: 'loc-a',
  startDate: '2026-10-05',
  endDate: '2026-10-08',
  price: { days: 3, basePrice: 150, insuranceCost: 0, fees: 0, totalPrice: 150 },
  payment: { method: 'card', amount: 150, status: 'paid' },
};

async function syncStates() {
  return (await bookingRepository.listBookings()).map((booking) => booking.syncState);
}

describe('syncPendingBookings', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    setSimulateSyncFailure(false);
  });

  afterEach(async () => {
    // Unmount hooks first so removing their observers can't re-schedule query GC timers.
    await cleanup();
    queryClient
      .getMutationCache()
      .getAll()
      .forEach((mutation) => mutation.destroy());
    queryClient.clear();
  });

  it('marks every pending booking as synced', async () => {
    await bookingRepository.createBooking(input);
    await bookingRepository.createBooking({ ...input, carId: 'car-2' });
    await bookingRepository.createBooking({ ...input, carId: 'car-3' });

    await syncPendingBookings();

    expect(await syncStates()).toEqual(['synced', 'synced', 'synced']);
  });

  it('marks bookings as failed when the push fails, and a retry fixes them', async () => {
    await bookingRepository.createBooking(input);

    setSimulateSyncFailure(true);
    await syncPendingBookings();
    expect(await syncStates()).toEqual(['failed']);

    setSimulateSyncFailure(false);
    await syncPendingBookings();
    expect(await syncStates()).toEqual(['synced']);
  });

  it('keeps a date change made at any point of a sync pass and syncs it afterwards', async () => {
    // Each round lets the pass get a little further before the user edits,
    // so the edit lands before, during and after the push in turn.
    for (let ticks = 0; ticks < 30; ticks++) {
      await AsyncStorage.clear();
      const booking = await bookingRepository.createBooking(input);

      const pass = syncPendingBookings();
      for (let tick = 0; tick < ticks; tick++) await Promise.resolve();
      await bookingRepository.updateBooking(booking.id, { endDate: '2026-10-09' });
      const followUp = requestSync(); // what the mutation hooks do after every change
      await Promise.all([pass, followUp]);

      expect(await bookingRepository.getBooking(booking.id)).toMatchObject({
        endDate: '2026-10-09',
        status: 'confirmed',
        syncState: 'synced',
      });
    }
  });

  it('clears the pending count after booking a car while online', async () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    const { result } = await renderHook(() => ({ create: useCreateBooking(), status: useSyncStatus() }), { wrapper });

    await result.current.create.mutateAsync(input);

    await waitFor(() => expect(result.current.status).toEqual({ pending: 0, failed: 0 }));
    expect(await syncStates()).toEqual(['synced']);
  });
});
