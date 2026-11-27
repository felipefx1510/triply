-- =============================================================================
-- Triply — Seed opcional da conta demonstração (demo@triply.com)
-- Pré-requisito: crie o usuário demo@triply.com em Authentication -> Users
-- (ou pelo próprio app) antes de executar este script no SQL Editor.
-- =============================================================================

do $$
declare
  v_user_id uuid;
  v_trip_id uuid;
  v_day1_id uuid;
  v_day2_id uuid;
  v_start date := current_date + 12;
begin
  select id into v_user_id
  from auth.users
  where lower(email) = 'demo@triply.com'
  limit 1;

  if v_user_id is null then
    raise notice 'Usuário demo@triply.com não encontrado em auth.users. Crie-o primeiro.';
    return;
  end if;

  -- Garante perfil e aceite do termo para a conta demo
  insert into public.profiles (id, name, terms_accepted_at, terms_version)
  values (v_user_id, 'Felipe Oliveira', now(), '1.0')
  on conflict (id) do update
    set name = excluded.name,
        terms_accepted_at = coalesce(public.profiles.terms_accepted_at, excluded.terms_accepted_at),
        terms_version = coalesce(public.profiles.terms_version, excluded.terms_version);

  -- Evita duplicar a viagem de demonstração
  if exists (
    select 1 from public.trips
    where user_id = v_user_id and name = 'Férias em Noronha'
  ) then
    raise notice 'Viagem "Férias em Noronha" já existe para demo@triply.com.';
    return;
  end if;

  insert into public.trips (
    user_id, name, destination_id, start_date, end_date, travelers, budget, description
  )
  values (
    v_user_id,
    'Férias em Noronha',
    'fernando-de-noronha',
    v_start,
    v_start + 4,
    2,
    8500.00,
    'Viagem para relaxar, fazer mergulho livre na Baía do Sancho e curtir o pôr do sol no Boldró.'
  )
  returning id into v_trip_id;

  insert into public.itinerary_days (trip_id, day_number, date, title)
  values (v_trip_id, 1, v_start, 'Chegada e ambientação')
  returning id into v_day1_id;

  insert into public.itinerary_days (trip_id, day_number, date, title)
  values (v_trip_id, 2, v_start + 1, 'Praias do Mar de Dentro')
  returning id into v_day2_id;

  insert into public.itinerary_days (trip_id, day_number, date, title)
  values
    (v_trip_id, 3, v_start + 2, 'Passeio de barco'),
    (v_trip_id, 4, v_start + 3, 'Dia livre na Baía dos Porcos'),
    (v_trip_id, 5, v_start + 4, 'Últimos passeios e retorno');

  insert into public.activities (day_id, time, title, location, description)
  values
    (v_day1_id, '09:00', 'Chegada ao aeroporto de Noronha', 'Aeroporto Governador Carlos Wilson', 'Desembarque e traslado até a pousada.'),
    (v_day1_id, '14:30', 'Passeio na Praia do Cachorro', 'Praia do Cachorro', null),
    (v_day2_id, '08:30', 'Trilha e mergulho na Baía do Sancho', 'PARNAMAR — Baía do Sancho', null);

  insert into public.expenses (trip_id, description, amount, category, date)
  values
    (v_trip_id, 'Passagens aéreas (ida e volta)', 2450.00, 'transporte', v_start),
    (v_trip_id, 'Pousada Vila dos Remédios (4 diárias)', 3200.00, 'hospedagem', v_start);

  insert into public.checklist_items (trip_id, label, checked, category)
  values
    (v_trip_id, 'Documento de identidade / CNH', true, 'Documentos'),
    (v_trip_id, 'Protetor solar biodegradável FPS 50+', true, 'Saúde'),
    (v_trip_id, 'Máscara de snorkel', false, 'Praia');

  raise notice 'Seed da conta demo@triply.com aplicado com sucesso!';
end $$;
