import { createSeedTrips, DEMO_USER } from '@/data';
import {
  ChecklistItem,
  CreateActivityInput,
  CreateChecklistItemInput,
  CreateExpenseInput,
  CreateTripInput,
  CreateTripPhotoInput,
  Expense,
  Trip,
  TripPhoto,
  UpdateTripInput,
} from '@/types';
import { generateId, generateItineraryDays, sortActivitiesByTime } from '@/utils';

import { apiClient } from './apiClient';
import { storage, STORAGE_KEYS } from './storage';

function normalizeTrip(trip: Trip): Trip {
  return {
    ...trip,
    itinerary: Array.isArray(trip.itinerary) ? trip.itinerary : [],
    expenses: Array.isArray(trip.expenses) ? trip.expenses : [],
    checklist: Array.isArray(trip.checklist) ? trip.checklist : [],
    photos: Array.isArray(trip.photos) ? trip.photos : [],
  };
}

async function getAllStoredTrips(): Promise<Trip[]> {
  const stored = await storage.getItem<Trip[]>(STORAGE_KEYS.TRIPS);
  if (stored !== null) {
    return stored.map(normalizeTrip);
  }

  const alreadySeeded = await storage.getItem<boolean>(STORAGE_KEYS.TRIPS_SEEDED);
  if (alreadySeeded) {
    return [];
  }

  const seeded = createSeedTrips(DEMO_USER.id);
  await storage.setItem(STORAGE_KEYS.TRIPS, seeded);
  await storage.setItem(STORAGE_KEYS.TRIPS_SEEDED, true);
  return seeded;
}

async function mutateUserTrip(
  userId: string,
  tripId: string,
  updater: (trip: Trip) => Trip,
): Promise<Trip> {
  return storage.runExclusive(async () => {
    const allTrips = await getAllStoredTrips();
    let updatedTrip: Trip | null = null;

    const updatedTrips = allTrips.map((trip) => {
      if (trip.id !== tripId || trip.userId !== userId) {
        return trip;
      }
      updatedTrip = normalizeTrip(updater(trip));
      return updatedTrip;
    });

    if (!updatedTrip) {
      throw new Error('Viagem não encontrada.');
    }

    await storage.setItem(STORAGE_KEYS.TRIPS, updatedTrips);

    apiClient
      .request(`/trips/${encodeURIComponent(tripId)}`, {
        method: 'PUT',
        body: JSON.stringify(updatedTrip),
      })
      .catch(() => {});

    return updatedTrip;
  });
}

export const tripService = {
  async getTripsByUser(userId: string): Promise<Trip[]> {
    try {
      const remote = await apiClient.request<{ trips: Trip[] }>(
        `/trips?userId=${encodeURIComponent(userId)}`,
        { method: 'GET' },
      );
      if (remote?.trips) {
        const normalizedRemote = remote.trips
          .map(normalizeTrip)
          .sort((a, b) => a.startDate.localeCompare(b.startDate));
        await storage.setItem(STORAGE_KEYS.TRIPS, normalizedRemote);
        await storage.setItem(STORAGE_KEYS.TRIPS_SEEDED, true);
        return normalizedRemote;
      }
    } catch {
      // Fallback transparente para AsyncStorage (modo offline)
    }

    const allTrips = await getAllStoredTrips();
    return allTrips
      .filter((trip) => trip.userId === userId)
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  },

  createTrip(userId: string, input: CreateTripInput): Promise<Trip> {
    return storage.runExclusive(async () => {
      const allTrips = await getAllStoredTrips();

      const newTrip: Trip = {
        id: generateId('trip'),
        userId,
        name: input.name.trim(),
        destinationId: input.destinationId,
        startDate: input.startDate,
        endDate: input.endDate,
        travelers: input.travelers,
        budget: input.budget,
        description: input.description?.trim() || undefined,
        itinerary: generateItineraryDays(input.startDate, input.endDate),
        expenses: [],
        checklist: [],
        photos: [],
        createdAt: new Date().toISOString(),
      };

      const updatedTrips = [...allTrips, newTrip];
      await storage.setItem(STORAGE_KEYS.TRIPS, updatedTrips);

      apiClient
        .request('/trips', {
          method: 'POST',
          body: JSON.stringify(newTrip),
        })
        .catch(() => {});

      return newTrip;
    });
  },

  updateTrip(userId: string, tripId: string, input: UpdateTripInput): Promise<Trip> {
    return mutateUserTrip(userId, tripId, (trip) => {
      const nextStartDate = input.startDate ?? trip.startDate;
      const nextEndDate = input.endDate ?? trip.endDate;
      const datesChanged =
        nextStartDate !== trip.startDate || nextEndDate !== trip.endDate;

      let nextItinerary = trip.itinerary;
      if (datesChanged) {
        const previousByDay = new Map(
          trip.itinerary.map((day) => [day.dayNumber, day.activities]),
        );
        nextItinerary = generateItineraryDays(nextStartDate, nextEndDate).map((day) => ({
          ...day,
          activities: previousByDay.get(day.dayNumber) ?? [],
        }));
      }

      return {
        ...trip,
        name: input.name !== undefined ? input.name.trim() : trip.name,
        destinationId: input.destinationId ?? trip.destinationId,
        startDate: nextStartDate,
        endDate: nextEndDate,
        travelers: input.travelers ?? trip.travelers,
        budget: input.budget ?? trip.budget,
        description:
          input.description !== undefined
            ? input.description.trim() || undefined
            : trip.description,
        itinerary: nextItinerary,
      };
    });
  },

  deleteTrip(userId: string, tripId: string): Promise<void> {
    return storage.runExclusive(async () => {
      const allTrips = await getAllStoredTrips();
      const updatedTrips = allTrips.filter(
        (trip) => !(trip.id === tripId && trip.userId === userId),
      );
      await storage.setItem(STORAGE_KEYS.TRIPS, updatedTrips);
      apiClient
        .request(`/trips/${encodeURIComponent(tripId)}`, {
          method: 'DELETE',
        })
        .catch(() => {});
    });
  },

  addActivity(
    userId: string,
    tripId: string,
    dayNumber: number,
    input: CreateActivityInput,
  ): Promise<Trip> {
    return mutateUserTrip(userId, tripId, (trip) => {
      const newActivity = {
        id: generateId('act'),
        time: input.time.trim(),
        title: input.title.trim(),
        location: input.location.trim(),
        description: input.description?.trim() || undefined,
      };

      const nextItinerary = trip.itinerary.map((day) => {
        if (day.dayNumber !== dayNumber) {
          return day;
        }
        return {
          ...day,
          activities: sortActivitiesByTime([...day.activities, newActivity]),
        };
      });

      return {
        ...trip,
        itinerary: nextItinerary,
      };
    });
  },

  removeActivity(
    userId: string,
    tripId: string,
    dayNumber: number,
    activityId: string,
  ): Promise<Trip> {
    return mutateUserTrip(userId, tripId, (trip) => {
      const nextItinerary = trip.itinerary.map((day) => {
        if (day.dayNumber !== dayNumber) {
          return day;
        }
        return {
          ...day,
          activities: day.activities.filter((activity) => activity.id !== activityId),
        };
      });

      return {
        ...trip,
        itinerary: nextItinerary,
      };
    });
  },

  addExpense(
    userId: string,
    tripId: string,
    input: CreateExpenseInput,
  ): Promise<Trip> {
    return mutateUserTrip(userId, tripId, (trip) => {
      const newExpense: Expense = {
        id: generateId('exp'),
        description: input.description.trim(),
        amount: input.amount,
        category: input.category,
        date: input.date,
      };

      return {
        ...trip,
        expenses: [newExpense, ...trip.expenses].sort((a, b) =>
          b.date.localeCompare(a.date),
        ),
      };
    });
  },

  removeExpense(userId: string, tripId: string, expenseId: string): Promise<Trip> {
    return mutateUserTrip(userId, tripId, (trip) => ({
      ...trip,
      expenses: trip.expenses.filter((expense) => expense.id !== expenseId),
    }));
  },

  addChecklistItem(
    userId: string,
    tripId: string,
    input: CreateChecklistItemInput,
  ): Promise<Trip> {
    return mutateUserTrip(userId, tripId, (trip) => {
      const newItem: ChecklistItem = {
        id: generateId('chk'),
        label: input.label.trim(),
        checked: input.checked ?? false,
        category: input.category,
      };

      return {
        ...trip,
        checklist: [...trip.checklist, newItem],
      };
    });
  },

  addChecklistItemsBulk(
    userId: string,
    tripId: string,
    labels: string[],
  ): Promise<Trip> {
    return mutateUserTrip(userId, tripId, (trip) => {
      const existing = new Set(
        trip.checklist.map((item) => item.label.trim().toLowerCase()),
      );

      const newItems: ChecklistItem[] = labels
        .map((label) => label.trim())
        .filter((label) => label.length > 0 && !existing.has(label.toLowerCase()))
        .map((label) => {
          existing.add(label.toLowerCase());
          return {
            id: generateId('chk'),
            label,
            checked: false,
          };
        });

      return {
        ...trip,
        checklist: [...trip.checklist, ...newItems],
      };
    });
  },

  toggleChecklistItem(
    userId: string,
    tripId: string,
    itemId: string,
  ): Promise<Trip> {
    return mutateUserTrip(userId, tripId, (trip) => ({
      ...trip,
      checklist: trip.checklist.map((item) =>
        item.id === itemId ? { ...item, checked: !item.checked } : item,
      ),
    }));
  },

  removeChecklistItem(
    userId: string,
    tripId: string,
    itemId: string,
  ): Promise<Trip> {
    return mutateUserTrip(userId, tripId, (trip) => ({
      ...trip,
      checklist: trip.checklist.filter((item) => item.id !== itemId),
    }));
  },

  addPhoto(
    userId: string,
    tripId: string,
    input: CreateTripPhotoInput,
  ): Promise<Trip> {
    return mutateUserTrip(userId, tripId, (trip) => {
      const newPhoto: TripPhoto = {
        id: generateId('photo'),
        uri: input.uri,
        createdAt: input.createdAt ?? new Date().toISOString(),
        latitude: input.latitude,
        longitude: input.longitude,
        caption: input.caption?.trim() || undefined,
      };

      return {
        ...trip,
        photos: [newPhoto, ...trip.photos],
      };
    });
  },

  removePhoto(userId: string, tripId: string, photoId: string): Promise<Trip> {
    return mutateUserTrip(userId, tripId, (trip) => ({
      ...trip,
      photos: trip.photos.filter((photo) => photo.id !== photoId),
    }));
  },

  setTripNotificationId(
    userId: string,
    tripId: string,
    notificationId?: string,
  ): Promise<Trip> {
    return mutateUserTrip(userId, tripId, (trip) => ({
      ...trip,
      notificationId,
    }));
  },

  resetTripsToSeed(): Promise<void> {
    return storage.runExclusive(async () => {
      await storage.multiRemove([STORAGE_KEYS.TRIPS, STORAGE_KEYS.TRIPS_SEEDED]);
    });
  },
};
