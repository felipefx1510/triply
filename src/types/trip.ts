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

export type ExpenseCategory =
  | 'hospedagem'
  | 'transporte'
  | 'alimentacao'
  | 'passeios'
  | 'compras'
  | 'outros';

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
}

export type CreateExpenseInput = Omit<Expense, 'id'>;
export type UpdateExpenseInput = Partial<CreateExpenseInput>;

export interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
  category?: string;
}

export interface CreateChecklistItemInput {
  label: string;
  checked?: boolean;
  category?: string;
}

export interface TripPhoto {
  id: string;
  uri: string;
  storagePath?: string;
  createdAt: string;
  latitude?: number;
  longitude?: number;
  caption?: string;
}

export interface CreateTripPhotoInput {
  uri: string;
  storagePath?: string;
  createdAt?: string;
  latitude?: number;
  longitude?: number;
  caption?: string;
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
  expenses: Expense[];
  checklist: ChecklistItem[];
  photos: TripPhoto[];
  notificationId?: string;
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

export type UpdateTripInput = Partial<CreateTripInput>;
