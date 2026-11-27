import { ItineraryDay } from '@/types';

const MONTHS_SHORT_PT = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
];

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  return `${year}-${month}-${day}`;
}

export function parseISODate(isoDate: string): Date {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

export function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function formatDateShort(isoDate: string): string {
  const date = parseISODate(isoDate);
  const day = pad(date.getDate());
  const month = MONTHS_SHORT_PT[date.getMonth()];
  return `${day} ${month}`;
}

export function formatDateFull(isoDate: string): string {
  const date = parseISODate(isoDate);
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

export function formatDateRange(startIso: string, endIso: string): string {
  const start = parseISODate(startIso);
  const end = parseISODate(endIso);
  const sameYear = start.getFullYear() === end.getFullYear();

  if (sameYear) {
    return `${formatDateShort(startIso)} — ${formatDateShort(endIso)} ${end.getFullYear()}`;
  }

  return `${formatDateShort(startIso)} ${start.getFullYear()} — ${formatDateShort(endIso)} ${end.getFullYear()}`;
}

export function getTripDurationDays(startIso: string, endIso: string): number {
  const start = parseISODate(startIso);
  const end = parseISODate(endIso);
  const diff = Math.round((end.getTime() - start.getTime()) / MS_PER_DAY);
  return Math.max(1, diff + 1);
}

export function getDaysUntilTrip(startIso: string): number {
  const today = startOfToday();
  const start = parseISODate(startIso);
  return Math.round((start.getTime() - today.getTime()) / MS_PER_DAY);
}

export function isTripPast(endIso: string): boolean {
  const today = startOfToday();
  const end = parseISODate(endIso);
  return end.getTime() < today.getTime();
}

export function formatCountdownLabel(startIso: string, endIso: string): string {
  const daysUntil = getDaysUntilTrip(startIso);

  if (daysUntil > 1) {
    return `Faltam ${daysUntil} dias`;
  }
  if (daysUntil === 1) {
    return 'Começa amanhã';
  }
  if (daysUntil === 0) {
    return 'Começa hoje';
  }
  if (!isTripPast(endIso)) {
    return 'Em andamento';
  }
  return 'Viagem concluída';
}

const MAX_ITINERARY_DAYS = 60;

export function generateItineraryDays(startIso: string, endIso: string): ItineraryDay[] {
  const totalDays = Math.min(MAX_ITINERARY_DAYS, getTripDurationDays(startIso, endIso));
  const start = parseISODate(startIso);

  return Array.from({ length: totalDays }, (_, index) => {
    const dayDate = addDays(start, index);
    const dayNumber = index + 1;
    let title = `Dia ${dayNumber}`;

    if (dayNumber === 1) {
      title = 'Chegada e ambientação';
    } else if (dayNumber === totalDays && totalDays > 1) {
      title = 'Últimos passeios e retorno';
    } else {
      title = `Exploração — Dia ${dayNumber}`;
    }

    return {
      dayNumber,
      date: toISODate(dayDate),
      title,
      activities: [],
    };
  });
}

export function sortActivitiesByTime<T extends { time: string }>(activities: T[]): T[] {
  return [...activities].sort((a, b) => a.time.localeCompare(b.time));
}
