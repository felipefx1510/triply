import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { tripService } from '@/services';
import { CreateActivityInput, CreateTripInput, Trip } from '@/types';
import { isTripPast } from '@/utils';

import { AuthContext } from './AuthContext';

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
  const authContext = useContext(AuthContext);
  if (!authContext) {
    throw new Error('TripsProvider deve ser utilizado dentro de um AuthProvider.');
  }

  const { user } = authContext;
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const requestIdRef = useRef(0);

  const refreshTrips = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (!user) {
      setTrips([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const userTrips = await tripService.getTripsByUser(user.id);
      if (requestIdRef.current === requestId) {
        setTrips(userTrips);
      }
    } finally {
      if (requestIdRef.current === requestId) {
        setIsLoading(false);
      }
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

  const deleteTrip = useCallback(
    async (tripId: string) => {
      if (!user) {
        throw new Error('Faça login para excluir uma viagem.');
      }
      await tripService.deleteTrip(user.id, tripId);
      setTrips((prev) => prev.filter((trip) => trip.id !== tripId));
    },
    [user],
  );

  const addActivity = useCallback(
    async (tripId: string, dayNumber: number, input: CreateActivityInput) => {
      if (!user) {
        throw new Error('Faça login para editar o roteiro.');
      }
      const updated = await tripService.addActivity(
        user.id,
        tripId,
        dayNumber,
        input,
      );
      setTrips((prev) => prev.map((trip) => (trip.id === tripId ? updated : trip)));
      return updated;
    },
    [user],
  );

  const removeActivity = useCallback(
    async (tripId: string, dayNumber: number, activityId: string) => {
      if (!user) {
        throw new Error('Faça login para editar o roteiro.');
      }
      const updated = await tripService.removeActivity(
        user.id,
        tripId,
        dayNumber,
        activityId,
      );
      setTrips((prev) => prev.map((trip) => (trip.id === tripId ? updated : trip)));
      return updated;
    },
    [user],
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
