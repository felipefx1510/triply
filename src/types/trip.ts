export interface Activity {
  id: string;
  time: string;
  title: string;
  location: string;
  description?: string;
}

export type CreateActivityInput = Omit<Activity, 'id'>;

export interface ItineraryDay {
  dayNumber: number;
  date: string;
  title: string;
  activities: Activity[];
}

export interface Trip {
  id: string;
  userId: string;
  name: string;
  destinationId: string;
  startDate: string;
  endDate: string;
  travelers: number;
  budget: number;
  description?: string;
  itinerary: ItineraryDay[];
  createdAt: string;
}

export interface CreateTripInput {
  name: string;
  destinationId: string;
  startDate: string;
  endDate: string;
  travelers: number;
  budget: number;
  description?: string;
}
