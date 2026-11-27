import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { tripService } from '@/services';
import { CreateActivityInput, CreateTripInput, Trip } from '@/types';
import { isTripPast } from '@/utils';

export interface TripsContextData {
  trips: Trip[];
  upcomingTrips: Trip[];
  pastTrips: Trip[];
  nextTrip: Trip | null;
  isLoading: boolean;
  refreshTrips: () => Promise<void>;
  getTripById: (tripId: string) => Trip | undefined;
  createTrip: (input: CreateTripInput) => Promise<Trip>;
  deleteTrip: (tripId: string) => Promise<void>;
  addActivity: (
    tripId: string,
    dayNumber: number,
    input: CreateActivityInput,
  ) => Promise<Trip>;
  removeActivity: (
    tripId: string,
    dayNumber: number,
    activityId: string,
  ) => Promise<Trip>;
}

export const TripsContext = createContext<TripsContextData | undefined>(undefined);

interface TripsProviderProps {
  children: React.ReactNode;
}

export function TripsProvider({ children }: TripsProviderProps) {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const refreshTrips = useCallback(async () => {
    if (!user) {
      setTrips([]);
      return;
    }

    setIsLoading(true);
    try {
      const userTrips = await tripService.getTripsByUser(user.id);
      setTrips(userTrips);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshTrips();
  }, [refreshTrips]);

  const getTripById = useCallback(
    (tripId: string) => trips.find((trip) => trip.id === tripId),
    [trips],
  );

  const createTrip = useCallback(
    async (input: CreateTripInput) => {
      if (!user) {
        throw new Error('Faça login para criar uma viagem.');
      }

      const created = await tripService.createTrip(user.id, input);
      setTrips((prev) =>
        [...prev, created].sort((a, b) => a.startDate.localeCompare(b.startDate)),
      );
      return created;
    },
    [user],
  );

  const deleteTrip = useCallback(async (tripId: string) => {
    await tripService.deleteTrip(tripId);
    setTrips((prev) => prev.filter((trip) => trip.id !== tripId));
  }, []);

  const addActivity = useCallback(
    async (tripId: string, dayNumber: number, input: CreateActivityInput) => {
      const updated = await tripService.addActivity(tripId, dayNumber, input);
      setTrips((prev) => prev.map((trip) => (trip.id === tripId ? updated : trip)));
      return updated;
    },
    [],
  );

  const removeActivity = useCallback(
    async (tripId: string, dayNumber: number, activityId: string) => {
      const updated = await tripService.removeActivity(tripId, dayNumber, activityId);
      setTrips((prev) => prev.map((trip) => (trip.id === tripId ? updated : trip)));
      return updated;
    },
    [],
  );

  const upcomingTrips = useMemo(
    () =>
      trips
        .filter((trip) => !isTripPast(trip.endDate))
        .sort((a, b) => a.startDate.localeCompare(b.startDate)),
    [trips],
  );

  const pastTrips = useMemo(
    () =>
      trips
        .filter((trip) => isTripPast(trip.endDate))
        .sort((a, b) => b.endDate.localeCompare(a.endDate)),
    [trips],
  );

  const nextTrip = upcomingTrips[0] ?? null;

  const value = useMemo<TripsContextData>(
    () => ({
      trips,
      upcomingTrips,
      pastTrips,
      nextTrip,
      isLoading,
      refreshTrips,
      getTripById,
      createTrip,
      deleteTrip,
      addActivity,
      removeActivity,
    }),
    [
      trips,
      upcomingTrips,
      pastTrips,
      nextTrip,
      isLoading,
      refreshTrips,
      getTripById,
      createTrip,
      deleteTrip,
      addActivity,
      removeActivity,
    ],
  );

  return <TripsContext.Provider value={value}>{children}</TripsContext.Provider>;
}
