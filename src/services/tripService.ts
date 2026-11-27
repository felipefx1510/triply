import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { mapTripRowToTrip, TripRow } from '@/mappers/tripMapper';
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
import { generateItineraryDays, mapSupabaseError } from '@/utils';

const TRIP_SELECT = `
  id,
  user_id,
  name,
  destination_id,
  start_date,
  end_date,
  travelers,
  budget,
  description,
  notification_id,
  created_at,
  itinerary_days (
    id,
    day_number,
    date,
    title,
    activities (
      id,
      time,
      title,
      location,
      description,
      created_at
    )
  ),
  expenses (
    id,
    description,
    amount,
    category,
    date,
    created_at
  ),
  checklist_items (
    id,
    label,
    checked,
    category,
    created_at
  ),
  trip_photos (
    id,
    storage_path,
    caption,
    latitude,
    longitude,
    created_at
  )
`;

const SIGNED_URL_TTL_SECONDS = 3600;

function ensureConfigured(): void {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Supabase não configurado. Preencha EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY no arquivo .env.',
    );
  }
}

function isStorageRelativePath(path: string): boolean {
  return (
    Boolean(path) &&
    !path.startsWith('http://') &&
    !path.startsWith('https://') &&
    !path.startsWith('file://') &&
    !path.startsWith('data:') &&
    !path.startsWith('content://')
  );
}

async function resolveSignedPhotoUrls(
  rows: TripRow[],
): Promise<Map<string, string>> {
  const paths = new Set<string>();
  for (const row of rows) {
    if (!Array.isArray(row.trip_photos)) {
      continue;
    }
    for (const photo of row.trip_photos) {
      if (isStorageRelativePath(photo.storage_path)) {
        paths.add(photo.storage_path);
      }
    }
  }

  const urlMap = new Map<string, string>();
  if (paths.size === 0) {
    return urlMap;
  }

  const pathList = Array.from(paths);
  const { data, error } = await supabase.storage
    .from('trip-photos')
    .createSignedUrls(pathList, SIGNED_URL_TTL_SECONDS);

  if (error || !data) {
    return urlMap;
  }

  for (const entry of data) {
    if (entry.path && entry.signedUrl) {
      urlMap.set(entry.path, entry.signedUrl);
    }
  }

  return urlMap;
}

async function fetchTripById(tripId: string): Promise<Trip> {
  ensureConfigured();

  const { data, error } = await supabase
    .from('trips')
    .select(TRIP_SELECT)
    .eq('id', tripId)
    .single<TripRow>();

  if (error || !data) {
    throw new Error(mapSupabaseError(error, 'Viagem não encontrada.'));
  }

  const signedUrls = await resolveSignedPhotoUrls([data]);
  return mapTripRowToTrip(data, signedUrls);
}

export const tripService = {
  async getTripsByUser(_userId?: string): Promise<Trip[]> {
    ensureConfigured();

    const { data, error } = await supabase
      .from('trips')
      .select(TRIP_SELECT)
      .order('start_date', { ascending: true })
      .returns<TripRow[]>();

    if (error) {
      throw new Error(
        mapSupabaseError(error, 'Não foi possível carregar suas viagens.'),
      );
    }

    const rows = data ?? [];
    const signedUrls = await resolveSignedPhotoUrls(rows);
    return rows.map((row) => mapTripRowToTrip(row, signedUrls));
  },

  async createTrip(userId: string, input: CreateTripInput): Promise<Trip> {
    ensureConfigured();

    const { data: createdTrip, error: tripError } = await supabase
      .from('trips')
      .insert({
        user_id: userId,
        name: input.name.trim(),
        destination_id: input.destinationId,
        start_date: input.startDate,
        end_date: input.endDate,
        travelers: input.travelers,
        budget: input.budget,
        description: input.description?.trim() || null,
      })
      .select('id')
      .single<{ id: string }>();

    if (tripError || !createdTrip) {
      throw new Error(
        mapSupabaseError(tripError, 'Não foi possível criar a viagem.'),
      );
    }

    const days = generateItineraryDays(input.startDate, input.endDate);
    if (days.length > 0) {
      const { error: daysError } = await supabase.from('itinerary_days').insert(
        days.map((day) => ({
          trip_id: createdTrip.id,
          day_number: day.dayNumber,
          date: day.date,
          title: day.title,
        })),
      );

      if (daysError) {
        throw new Error(
          mapSupabaseError(daysError, 'Não foi possível gerar os dias do roteiro.'),
        );
      }
    }

    return fetchTripById(createdTrip.id);
  },

  async updateTrip(
    _userId: string,
    tripId: string,
    input: UpdateTripInput,
  ): Promise<Trip> {
    ensureConfigured();

    const current = await fetchTripById(tripId);
    const nextStartDate = input.startDate ?? current.startDate;
    const nextEndDate = input.endDate ?? current.endDate;
    const datesChanged =
      nextStartDate !== current.startDate || nextEndDate !== current.endDate;

    const patch: Record<string, unknown> = {};
    if (input.name !== undefined) {
      patch.name = input.name.trim();
    }
    if (input.destinationId !== undefined) {
      patch.destination_id = input.destinationId;
    }
    if (input.startDate !== undefined) {
      patch.start_date = input.startDate;
    }
    if (input.endDate !== undefined) {
      patch.end_date = input.endDate;
    }
    if (input.travelers !== undefined) {
      patch.travelers = input.travelers;
    }
    if (input.budget !== undefined) {
      patch.budget = input.budget;
    }
    if (input.description !== undefined) {
      patch.description = input.description.trim() || null;
    }

    if (Object.keys(patch).length > 0) {
      const { error: updateError } = await supabase
        .from('trips')
        .update(patch)
        .eq('id', tripId);

      if (updateError) {
        throw new Error(
          mapSupabaseError(updateError, 'Não foi possível atualizar a viagem.'),
        );
      }
    }

    if (datesChanged) {
      const previousByDay = new Map(
        current.itinerary.map((day) => [day.dayNumber, day.activities]),
      );

      const { error: deleteDaysError } = await supabase
        .from('itinerary_days')
        .delete()
        .eq('trip_id', tripId);

      if (deleteDaysError) {
        throw new Error(
          mapSupabaseError(
            deleteDaysError,
            'Não foi possível atualizar os dias do roteiro.',
          ),
        );
      }

      const nextDays = generateItineraryDays(nextStartDate, nextEndDate);
      const { data: insertedDays, error: insertDaysError } = await supabase
        .from('itinerary_days')
        .insert(
          nextDays.map((day) => ({
            trip_id: tripId,
            day_number: day.dayNumber,
            date: day.date,
            title: day.title,
          })),
        )
        .select('id, day_number')
        .returns<Array<{ id: string; day_number: number }>>();

      if (insertDaysError) {
        throw new Error(
          mapSupabaseError(
            insertDaysError,
            'Não foi possível recriar os dias do roteiro.',
          ),
        );
      }

      const activitiesToRestore: Array<{
        day_id: string;
        time: string;
        title: string;
        location: string;
        description: string | null;
      }> = [];

      for (const insertedDay of insertedDays ?? []) {
        const previousActivities = previousByDay.get(insertedDay.day_number) ?? [];
        for (const activity of previousActivities) {
          activitiesToRestore.push({
            day_id: insertedDay.id,
            time: activity.time,
            title: activity.title,
            location: activity.location,
            description: activity.description ?? null,
          });
        }
      }

      if (activitiesToRestore.length > 0) {
        const { error: restoreError } = await supabase
          .from('activities')
          .insert(activitiesToRestore);

        if (restoreError) {
          throw new Error(
            mapSupabaseError(
              restoreError,
              'As datas foram atualizadas, mas não foi possível restaurar as atividades.',
            ),
          );
        }
      }
    }

    return fetchTripById(tripId);
  },

  async deleteTrip(_userId: string, tripId: string): Promise<void> {
    ensureConfigured();

    const { error } = await supabase.from('trips').delete().eq('id', tripId);
    if (error) {
      throw new Error(
        mapSupabaseError(error, 'Não foi possível excluir a viagem.'),
      );
    }
  },

  async addActivity(
    _userId: string,
    tripId: string,
    dayNumber: number,
    input: CreateActivityInput,
  ): Promise<Trip> {
    ensureConfigured();

    const { data: dayRow, error: dayError } = await supabase
      .from('itinerary_days')
      .select('id')
      .eq('trip_id', tripId)
      .eq('day_number', dayNumber)
      .single<{ id: string }>();

    if (dayError || !dayRow) {
      throw new Error(
        mapSupabaseError(dayError, 'Dia do roteiro não encontrado.'),
      );
    }

    const { error } = await supabase.from('activities').insert({
      day_id: dayRow.id,
      time: input.time.trim(),
      title: input.title.trim(),
      location: input.location.trim(),
      description: input.description?.trim() || null,
    });

    if (error) {
      throw new Error(
        mapSupabaseError(error, 'Não foi possível adicionar a atividade.'),
      );
    }

    return fetchTripById(tripId);
  },

  async removeActivity(
    _userId: string,
    tripId: string,
    _dayNumber: number,
    activityId: string,
  ): Promise<Trip> {
    ensureConfigured();

    const { error } = await supabase
      .from('activities')
      .delete()
      .eq('id', activityId);

    if (error) {
      throw new Error(
        mapSupabaseError(error, 'Não foi possível remover a atividade.'),
      );
    }

    return fetchTripById(tripId);
  },

  async addExpense(
    _userId: string,
    tripId: string,
    input: CreateExpenseInput,
  ): Promise<Trip> {
    ensureConfigured();

    const { error } = await supabase.from('expenses').insert({
      trip_id: tripId,
      description: input.description.trim(),
      amount: input.amount,
      category: input.category,
      date: input.date,
    });

    if (error) {
      throw new Error(
        mapSupabaseError(error, 'Não foi possível registrar o gasto.'),
      );
    }

    return fetchTripById(tripId);
  },

  async updateExpense(
    _userId: string,
    tripId: string,
    expenseId: string,
    input: UpdateExpenseInput,
  ): Promise<Trip> {
    ensureConfigured();

    const patch: Record<string, unknown> = {};
    if (input.description !== undefined) {
      patch.description = input.description.trim();
    }
    if (input.amount !== undefined) {
      patch.amount = input.amount;
    }
    if (input.category !== undefined) {
      patch.category = input.category;
    }
    if (input.date !== undefined) {
      patch.date = input.date;
    }

    const { error } = await supabase
      .from('expenses')
      .update(patch)
      .eq('id', expenseId)
      .eq('trip_id', tripId);

    if (error) {
      throw new Error(
        mapSupabaseError(error, 'Não foi possível atualizar o gasto.'),
      );
    }

    return fetchTripById(tripId);
  },

  async removeExpense(
    _userId: string,
    tripId: string,
    expenseId: string,
  ): Promise<Trip> {
    ensureConfigured();

    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', expenseId)
      .eq('trip_id', tripId);

    if (error) {
      throw new Error(
        mapSupabaseError(error, 'Não foi possível remover o gasto.'),
      );
    }

    return fetchTripById(tripId);
  },

  async addChecklistItem(
    _userId: string,
    tripId: string,
    input: CreateChecklistItemInput,
  ): Promise<Trip> {
    ensureConfigured();

    const { error } = await supabase.from('checklist_items').insert({
      trip_id: tripId,
      label: input.label.trim(),
      checked: input.checked ?? false,
      category: input.category ?? null,
    });

    if (error) {
      throw new Error(
        mapSupabaseError(error, 'Não foi possível adicionar o item ao checklist.'),
      );
    }

    return fetchTripById(tripId);
  },

  async addChecklistItemsBulk(
    _userId: string,
    tripId: string,
    labels: string[],
  ): Promise<Trip> {
    ensureConfigured();

    const { data: existingRows, error: fetchError } = await supabase
      .from('checklist_items')
      .select('label')
      .eq('trip_id', tripId)
      .returns<Array<{ label: string }>>();

    if (fetchError) {
      throw new Error(
        mapSupabaseError(fetchError, 'Não foi possível carregar o checklist.'),
      );
    }

    const existing = new Set(
      (existingRows ?? []).map((item) => item.label.trim().toLowerCase()),
    );

    const newRows: Array<{
      trip_id: string;
      label: string;
      checked: boolean;
    }> = [];

    for (const rawLabel of labels) {
      const cleaned = rawLabel.trim();
      const key = cleaned.toLowerCase();
      if (cleaned.length > 0 && !existing.has(key)) {
        existing.add(key);
        newRows.push({
          trip_id: tripId,
          label: cleaned,
          checked: false,
        });
      }
    }

    if (newRows.length > 0) {
      const { error: insertError } = await supabase
        .from('checklist_items')
        .insert(newRows);

      if (insertError) {
        throw new Error(
          mapSupabaseError(insertError, 'Não foi possível adicionar as sugestões.'),
        );
      }
    }

    return fetchTripById(tripId);
  },

  async toggleChecklistItem(
    _userId: string,
    tripId: string,
    itemId: string,
  ): Promise<Trip> {
    ensureConfigured();

    const { data: item, error: fetchError } = await supabase
      .from('checklist_items')
      .select('checked')
      .eq('id', itemId)
      .eq('trip_id', tripId)
      .single<{ checked: boolean }>();

    if (fetchError || !item) {
      throw new Error(
        mapSupabaseError(fetchError, 'Item do checklist não encontrado.'),
      );
    }

    const { error } = await supabase
      .from('checklist_items')
      .update({ checked: !item.checked })
      .eq('id', itemId)
      .eq('trip_id', tripId);

    if (error) {
      throw new Error(
        mapSupabaseError(error, 'Não foi possível atualizar o item.'),
      );
    }

    return fetchTripById(tripId);
  },

  async removeChecklistItem(
    _userId: string,
    tripId: string,
    itemId: string,
  ): Promise<Trip> {
    ensureConfigured();

    const { error } = await supabase
      .from('checklist_items')
      .delete()
      .eq('id', itemId)
      .eq('trip_id', tripId);

    if (error) {
      throw new Error(
        mapSupabaseError(error, 'Não foi possível remover o item.'),
      );
    }

    return fetchTripById(tripId);
  },

  async addPhoto(
    _userId: string,
    tripId: string,
    input: CreateTripPhotoInput,
  ): Promise<Trip> {
    ensureConfigured();

    const { error } = await supabase.from('trip_photos').insert({
      trip_id: tripId,
      storage_path: input.storagePath ?? input.uri,
      caption: input.caption?.trim() || null,
      latitude: input.latitude ?? null,
      longitude: input.longitude ?? null,
    });

    if (error) {
      throw new Error(
        mapSupabaseError(error, 'Não foi possível salvar a foto da viagem.'),
      );
    }

    return fetchTripById(tripId);
  },

  async removePhoto(
    _userId: string,
    tripId: string,
    photoId: string,
  ): Promise<Trip> {
    ensureConfigured();

    const { error } = await supabase
      .from('trip_photos')
      .delete()
      .eq('id', photoId)
      .eq('trip_id', tripId);

    if (error) {
      throw new Error(
        mapSupabaseError(error, 'Não foi possível remover a foto.'),
      );
    }

    return fetchTripById(tripId);
  },

  async setTripNotificationId(
    _userId: string,
    tripId: string,
    notificationId?: string,
  ): Promise<Trip> {
    ensureConfigured();

    const { error } = await supabase
      .from('trips')
      .update({ notification_id: notificationId ?? null })
      .eq('id', tripId);

    if (error) {
      throw new Error(
        mapSupabaseError(error, 'Não foi possível salvar o lembrete da viagem.'),
      );
    }

    return fetchTripById(tripId);
  },
};
