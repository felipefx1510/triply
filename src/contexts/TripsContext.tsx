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
import {
  CreateActivityInput,
  CreateChecklistItemInput,
  CreateExpenseInput,
  CreateTripInput,
  CreateTripPhotoInput,
  Trip,
  UpdateExpenseInput,
  UpdateTripInput,
} from '@/types';
import { isTripPast, mapSupabaseError } from '@/utils';

import { AuthContext } from './AuthContext';

export interface TripsContextData {
  trips: Trip[];
  upcomingTrips: Trip[];
  pastTrips: Trip[];
  nextTrip: Trip | null;
  isLoading: boolean;
  error: string | null;
  refreshTrips: () => Promise<void>;
  getTripById: (tripId: string) => Trip | undefined;
  createTrip: (input: CreateTripInput) => Promise<Trip>;
  updateTrip: (tripId: string, input: UpdateTripInput) => Promise<Trip>;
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
  addExpense: (tripId: string, input: CreateExpenseInput) => Promise<Trip>;
  updateExpense: (
    tripId: string,
    expenseId: string,
    input: UpdateExpenseInput,
  ) => Promise<Trip>;
  removeExpense: (tripId: string, expenseId: string) => Promise<Trip>;
  addChecklistItem: (
    tripId: string,
    input: CreateChecklistItemInput,
  ) => Promise<Trip>;
  addChecklistItemsBulk: (tripId: string, labels: string[]) => Promise<Trip>;
  toggleChecklistItem: (tripId: string, itemId: string) => Promise<Trip>;
  removeChecklistItem: (tripId: string, itemId: string) => Promise<Trip>;
  addPhoto: (tripId: string, input: CreateTripPhotoInput) => Promise<Trip>;
  removePhoto: (tripId: string, photoId: string) => Promise<Trip>;
  setTripNotificationId: (
    tripId: string,
    notificationId?: string,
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
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  const replaceTrip = useCallback((updated: Trip) => {
    setTrips((prev) =>
      prev
        .map((trip) => (trip.id === updated.id ? updated : trip))
        .sort((a, b) => a.startDate.localeCompare(b.startDate)),
    );
  }, []);

  const refreshTrips = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (!user) {
      setTrips([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const userTrips = await tripService.getTripsByUser(user.id);
      if (requestIdRef.current === requestId) {
        setTrips(userTrips);
      }
    } catch (err) {
      if (requestIdRef.current === requestId) {
        setError(
          mapSupabaseError(err, 'Não foi possível carregar suas viagens.'),
        );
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

  const updateTrip = useCallback(
    async (tripId: string, input: UpdateTripInput) => {
      if (!user) {
        throw new Error('Faça login para editar a viagem.');
      }

      const updated = await tripService.updateTrip(user.id, tripId, input);
      replaceTrip(updated);
      return updated;
    },
    [user, replaceTrip],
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
      replaceTrip(updated);
      return updated;
    },
    [user, replaceTrip],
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
      replaceTrip(updated);
      return updated;
    },
    [user, replaceTrip],
  );

  const addExpense = useCallback(
    async (tripId: string, input: CreateExpenseInput) => {
      if (!user) {
        throw new Error('Faça login para registrar gastos.');
      }
      const updated = await tripService.addExpense(user.id, tripId, input);
      replaceTrip(updated);
      return updated;
    },
    [user, replaceTrip],
  );

  const updateExpense = useCallback(
    async (tripId: string, expenseId: string, input: UpdateExpenseInput) => {
      if (!user) {
        throw new Error('Faça login para editar gastos.');
      }
      const updated = await tripService.updateExpense(
        user.id,
        tripId,
        expenseId,
        input,
      );
      replaceTrip(updated);
      return updated;
    },
    [user, replaceTrip],
  );

  const removeExpense = useCallback(
    async (tripId: string, expenseId: string) => {
      if (!user) {
        throw new Error('Faça login para remover gastos.');
      }
      const updated = await tripService.removeExpense(user.id, tripId, expenseId);
      replaceTrip(updated);
      return updated;
    },
    [user, replaceTrip],
  );

  const addChecklistItem = useCallback(
    async (tripId: string, input: CreateChecklistItemInput) => {
      if (!user) {
        throw new Error('Faça login para editar o checklist.');
      }
      const updated = await tripService.addChecklistItem(user.id, tripId, input);
      replaceTrip(updated);
      return updated;
    },
    [user, replaceTrip],
  );

  const addChecklistItemsBulk = useCallback(
    async (tripId: string, labels: string[]) => {
      if (!user) {
        throw new Error('Faça login para editar o checklist.');
      }
      const updated = await tripService.addChecklistItemsBulk(
        user.id,
        tripId,
        labels,
      );
      replaceTrip(updated);
      return updated;
    },
    [user, replaceTrip],
  );

  const toggleChecklistItem = useCallback(
    async (tripId: string, itemId: string) => {
      if (!user) {
        throw new Error('Faça login para editar o checklist.');
      }
      const updated = await tripService.toggleChecklistItem(
        user.id,
        tripId,
        itemId,
      );
      replaceTrip(updated);
      return updated;
    },
    [user, replaceTrip],
  );

  const removeChecklistItem = useCallback(
    async (tripId: string, itemId: string) => {
      if (!user) {
        throw new Error('Faça login para editar o checklist.');
      }
      const updated = await tripService.removeChecklistItem(
        user.id,
        tripId,
        itemId,
      );
      replaceTrip(updated);
      return updated;
    },
    [user, replaceTrip],
  );

  const addPhoto = useCallback(
    async (tripId: string, input: CreateTripPhotoInput) => {
      if (!user) {
        throw new Error('Faça login para adicionar fotos.');
      }
      const updated = await tripService.addPhoto(user.id, tripId, input);
      replaceTrip(updated);
      return updated;
    },
    [user, replaceTrip],
  );

  const removePhoto = useCallback(
    async (tripId: string, photoId: string) => {
      if (!user) {
        throw new Error('Faça login para remover fotos.');
      }
      const updated = await tripService.removePhoto(user.id, tripId, photoId);
      replaceTrip(updated);
      return updated;
    },
    [user, replaceTrip],
  );

  const setTripNotificationId = useCallback(
    async (tripId: string, notificationId?: string) => {
      if (!user) {
        throw new Error('Faça login para configurar lembretes.');
      }
      const updated = await tripService.setTripNotificationId(
        user.id,
        tripId,
        notificationId,
      );
      replaceTrip(updated);
      return updated;
    },
    [user, replaceTrip],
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
      error,
      refreshTrips,
      getTripById,
      createTrip,
      updateTrip,
      deleteTrip,
      addActivity,
      removeActivity,
      addExpense,
      updateExpense,
      removeExpense,
      addChecklistItem,
      addChecklistItemsBulk,
      toggleChecklistItem,
      removeChecklistItem,
      addPhoto,
      removePhoto,
      setTripNotificationId,
    }),
    [
      trips,
      upcomingTrips,
      pastTrips,
      nextTrip,
      isLoading,
      error,
      refreshTrips,
      getTripById,
      createTrip,
      updateTrip,
      deleteTrip,
      addActivity,
      removeActivity,
      addExpense,
      updateExpense,
      removeExpense,
      addChecklistItem,
      addChecklistItemsBulk,
      toggleChecklistItem,
      removeChecklistItem,
      addPhoto,
      removePhoto,
      setTripNotificationId,
    ],
  );

  return <TripsContext.Provider value={value}>{children}</TripsContext.Provider>;
}
