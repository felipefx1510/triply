import { createSeedTrips, DEMO_USER } from '@/data';
import { CreateActivityInput, CreateTripInput, Trip } from '@/types';
import { generateId, generateItineraryDays, sortActivitiesByTime } from '@/utils';

import { storage, STORAGE_KEYS } from './storage';

async function getAllStoredTrips(): Promise<Trip[]> {
  const stored = await storage.getItem<Trip[]>(STORAGE_KEYS.TRIPS);
  if (stored !== null) {
    return stored;
  }

  const seeded = createSeedTrips(DEMO_USER.id);
  await storage.setItem(STORAGE_KEYS.TRIPS, seeded);
  return seeded;
}

export const tripService = {
  async getTripsByUser(userId: string): Promise<Trip[]> {
    const allTrips = await getAllStoredTrips();
    return allTrips
      .filter((trip) => trip.userId === userId)
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  },

  async createTrip(userId: string, input: CreateTripInput): Promise<Trip> {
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
      createdAt: new Date().toISOString(),
    };

    const updatedTrips = [...allTrips, newTrip];
    await storage.setItem(STORAGE_KEYS.TRIPS, updatedTrips);
    return newTrip;
  },

  async deleteTrip(tripId: string): Promise<void> {
    const allTrips = await getAllStoredTrips();
    const updatedTrips = allTrips.filter((trip) => trip.id !== tripId);
    await storage.setItem(STORAGE_KEYS.TRIPS, updatedTrips);
  },

  async addActivity(
    tripId: string,
    dayNumber: number,
    input: CreateActivityInput,
  ): Promise<Trip> {
    const allTrips = await getAllStoredTrips();
    let updatedTrip: Trip | null = null;

    const updatedTrips = allTrips.map((trip) => {
      if (trip.id !== tripId) {
        return trip;
      }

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

      updatedTrip = {
        ...trip,
        itinerary: nextItinerary,
      };

      return updatedTrip;
    });

    if (!updatedTrip) {
      throw new Error('Viagem não encontrada.');
    }

    await storage.setItem(STORAGE_KEYS.TRIPS, updatedTrips);
    return updatedTrip;
  },

  async removeActivity(
    tripId: string,
    dayNumber: number,
    activityId: string,
  ): Promise<Trip> {
    const allTrips = await getAllStoredTrips();
    let updatedTrip: Trip | null = null;

    const updatedTrips = allTrips.map((trip) => {
      if (trip.id !== tripId) {
        return trip;
      }

      const nextItinerary = trip.itinerary.map((day) => {
        if (day.dayNumber !== dayNumber) {
          return day;
        }
        return {
          ...day,
          activities: day.activities.filter((activity) => activity.id !== activityId),
        };
      });

      updatedTrip = {
        ...trip,
        itinerary: nextItinerary,
      };

      return updatedTrip;
    });

    if (!updatedTrip) {
      throw new Error('Viagem não encontrada.');
    }

    await storage.setItem(STORAGE_KEYS.TRIPS, updatedTrips);
    return updatedTrip;
  },
};
