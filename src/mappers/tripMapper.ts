import {
  Activity,
  ChecklistItem,
  Expense,
  ExpenseCategory,
  ItineraryDay,
  Trip,
  TripPhoto,
} from '@/types';
import { sortActivitiesByTime } from '@/utils';

export interface ActivityRow {
  id: string;
  time: string;
  title: string;
  location: string;
  description: string | null;
  created_at?: string;
}

export interface ItineraryDayRow {
  id: string;
  day_number: number;
  date: string;
  title: string;
  activities?: ActivityRow[] | null;
}

export interface ExpenseRow {
  id: string;
  description: string;
  amount: number | string;
  category: string;
  date: string;
  created_at?: string;
}

export interface ChecklistItemRow {
  id: string;
  label: string;
  checked: boolean;
  category: string | null;
  created_at?: string;
}

export interface TripPhotoRow {
  id: string;
  storage_path: string;
  caption: string | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
}

export interface TripRow {
  id: string;
  user_id: string;
  name: string;
  destination_id: string;
  start_date: string;
  end_date: string;
  travelers: number;
  budget: number | string;
  description: string | null;
  notification_id: string | null;
  created_at: string;
  itinerary_days?: ItineraryDayRow[] | null;
  expenses?: ExpenseRow[] | null;
  checklist_items?: ChecklistItemRow[] | null;
  trip_photos?: TripPhotoRow[] | null;
}

function mapActivityRow(row: ActivityRow): Activity {
  return {
    id: row.id,
    time: row.time,
    title: row.title,
    location: row.location,
    description: row.description ?? undefined,
  };
}

function mapItineraryDayRow(row: ItineraryDayRow): ItineraryDay {
  const activities = Array.isArray(row.activities)
    ? sortActivitiesByTime(row.activities.map(mapActivityRow))
    : [];

  return {
    dayNumber: row.day_number,
    date: row.date,
    title: row.title,
    activities,
  };
}

function mapExpenseRow(row: ExpenseRow): Expense {
  return {
    id: row.id,
    description: row.description,
    amount: Number(row.amount ?? 0),
    category: row.category as ExpenseCategory,
    date: row.date,
  };
}

function mapChecklistItemRow(row: ChecklistItemRow): ChecklistItem {
  return {
    id: row.id,
    label: row.label,
    checked: Boolean(row.checked),
    category: row.category ?? undefined,
  };
}

function mapPhotoRow(
  row: TripPhotoRow,
  signedPhotoUrls?: Map<string, string>,
): TripPhoto {
  const resolvedUri = signedPhotoUrls?.get(row.storage_path) ?? row.storage_path;
  return {
    id: row.id,
    uri: resolvedUri,
    storagePath: row.storage_path,
    createdAt: row.created_at,
    latitude: row.latitude ?? undefined,
    longitude: row.longitude ?? undefined,
    caption: row.caption ?? undefined,
  };
}

export function mapTripRowToTrip(
  row: TripRow,
  signedPhotoUrls?: Map<string, string>,
): Trip {
  const itinerary = Array.isArray(row.itinerary_days)
    ? [...row.itinerary_days]
        .sort((a, b) => a.day_number - b.day_number)
        .map(mapItineraryDayRow)
    : [];

  const expenses = Array.isArray(row.expenses)
    ? [...row.expenses]
        .sort((a, b) => {
          const byDate = b.date.localeCompare(a.date);
          if (byDate !== 0) {
            return byDate;
          }
          return (b.created_at ?? '').localeCompare(a.created_at ?? '');
        })
        .map(mapExpenseRow)
    : [];

  const checklist = Array.isArray(row.checklist_items)
    ? [...row.checklist_items]
        .sort((a, b) => (a.created_at ?? '').localeCompare(b.created_at ?? ''))
        .map(mapChecklistItemRow)
    : [];

  const photos = Array.isArray(row.trip_photos)
    ? [...row.trip_photos]
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
        .map((photo) => mapPhotoRow(photo, signedPhotoUrls))
    : [];

  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    destinationId: row.destination_id,
    startDate: row.start_date,
    endDate: row.end_date,
    travelers: Number(row.travelers ?? 1),
    budget: Number(row.budget ?? 0),
    description: row.description ?? undefined,
    itinerary,
    expenses,
    checklist,
    photos,
    notificationId: row.notification_id ?? undefined,
    createdAt: row.created_at,
  };
}
