import { useCallback } from 'react';

import { notificationService } from '@/services';
import { Trip } from '@/types';

import { useTrips } from './useTrips';

export function useTripReminder() {
  const { setTripNotificationId } = useTrips();

  const scheduleForTrip = useCallback(
    async (trip: Pick<Trip, 'id' | 'name' | 'startDate' | 'notificationId'>) => {
      if (trip.notificationId) {
        await notificationService.cancelReminder(trip.notificationId);
      }

      const notificationId = await notificationService.scheduleTripReminder(trip);
      if (notificationId || trip.notificationId) {
        await setTripNotificationId(trip.id, notificationId);
      }
      return notificationId;
    },
    [setTripNotificationId],
  );

  const cancelForTrip = useCallback(async (notificationId?: string) => {
    await notificationService.cancelReminder(notificationId);
  }, []);

  return {
    scheduleForTrip,
    cancelForTrip,
  };
}
