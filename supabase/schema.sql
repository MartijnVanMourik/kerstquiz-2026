-- Kerstquiz: plak dit hele bestand in de SQL Editor van Supabase en klik op Run.
-- Je kunt het veilig opnieuw uitvoeren.
--
-- Uitgangspunt: niemand mag rechtstreeks bij de tabellen. Alles loopt via de
-- functies hieronder, en die controleren zelf wie wat mag. De sleutel in
-- config.js mag daardoor openbaar op GitHub staan.

create table if not exists public.quizmasters (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table if not exists public.spellen (
  code        text primary key,
  state       jsonb not null,                 -- wat tv en telefoons mogen zien
  prive       jsonb not null default '{}',    -- alleen voor de quizmaster
  versie      bigint not null default 1,
  bijgewerkt  timestamptz not null default now()
);

create table if not exists public.team_toegang (
  code          text not null references public.spellen (code) on delete cascade,
  team          text not null,
  token         text not null,                -- geheim van de telefoon van dit team
  laatste_item  text,
  primary key (code, team)
);

create table if not exists public.antwoorden (
  code       text not null references public.spellen (code) on delete cascade,
  team       text not null,
  item       text not null,
  antwoord   jsonb not null,
  binnen_op  timestamptz not null default now(),
  primary key (code, team, item)
);

-- RLS aan, zonder policies: rechtstreekse toegang is dus altijd dicht.
alter table public.quizmasters  enable row level security;
alter table public.spellen      enable row level security;
alter table public.team_toegang enable row level security;
alter table public.antwoorden   enable row level security;
revoke all on public.quizmasters, public.spellen, public.team_toegang, public.antwoorden
  from anon, authenticated;

create or replace function public.is_quizmaster() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.quizmasters where user_id = auth.uid());
$$;

-- ---------- Voor tv en telefoons ----------

-- De volledige stand gaat alleen mee als er iets veranderd is. Tv en telefoons
-- vragen dit ongeveer elke seconde op.
create or replace function public.spel_ophalen(p_code text, p_versie bigint default 0) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'versie', s.versie,
    'state',  case when s.versie is distinct from p_versie then s.state end,
    'bezet',  coalesce((select jsonb_agg(t.team) from public.team_toegang t where t.code = s.code), '[]'),
    'binnen', coalesce((select jsonb_agg(t.team) from public.team_toegang t
                        where t.code = s.code and t.laatste_item = s.state #>> '{item,id}'), '[]'))
  from public.spellen s where s.code = p_code;
$$;

-- De eerste telefoon die een team kiest, krijgt het. Daarna telt alleen die telefoon.
create or replace function public.team_kiezen(p_code text, p_team text, p_token text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if length(p_token) not between 16 and 100 or not exists (
    select 1 from public.spellen s, jsonb_array_elements(s.state -> 'teams') as t (team)
    where s.code = p_code and t.team ->> 'id' = p_team) then
    return false;
  end if;
  insert into public.team_toegang (code, team, token) values (p_code, p_team, p_token)
    on conflict (code, team) do nothing;
  return exists (select 1 from public.team_toegang
                 where code = p_code and team = p_team and token = p_token);
end $$;

-- Geeft 'ok', 'dicht' (te laat) of 'geen toegang'.
create or replace function public.antwoord_sturen(
  p_code text, p_team text, p_token text, p_item text, p_antwoord jsonb) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.team_toegang
                 where code = p_code and team = p_team and token = p_token) then
    return 'geen toegang';
  end if;
  -- for share: wacht als de quizmaster precies nu de tijd stopt
  perform 1 from public.spellen
    where code = p_code and state ->> 'fase' = 'open' and state #>> '{item,id}' = p_item
    for share;
  if not found or length(p_antwoord::text) > 1000 then
    return 'dicht';
  end if;
  insert into public.antwoorden (code, team, item, antwoord) values (p_code, p_team, p_item, p_antwoord)
    on conflict (code, team, item) do update set antwoord = excluded.antwoord, binnen_op = now();
  -- Een concept (nog niet verstuurd) telt mee als de tijd om is, maar zet het team niet op "binnen".
  if coalesce(p_antwoord ->> 'concept', 'false') <> 'true' then
    update public.team_toegang set laatste_item = p_item where code = p_code and team = p_team;
  end if;
  return 'ok';
end $$;

-- ---------- Alleen voor de quizmaster ----------

create or replace function public.spel_opslaan(p_code text, p_state jsonb, p_prive jsonb) returns bigint
language plpgsql security definer set search_path = '' as $$
declare v bigint;
begin
  if not public.is_quizmaster() then raise exception 'Alleen de quizmaster mag dit'; end if;
  insert into public.spellen as s (code, state, prive) values (p_code, p_state, p_prive)
    on conflict (code) do update
      set state = excluded.state, prive = excluded.prive, versie = s.versie + 1, bijgewerkt = now()
    returning versie into v;
  return v;
end $$;

create or replace function public.spel_quizmaster(p_code text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_quizmaster() then raise exception 'Alleen de quizmaster mag dit'; end if;
  return (select jsonb_build_object('state', state, 'prive', prive) from public.spellen where code = p_code);
end $$;

create or replace function public.antwoorden_ophalen(p_code text, p_item text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_quizmaster() then raise exception 'Alleen de quizmaster mag dit'; end if;
  return (select coalesce(jsonb_object_agg(team, antwoord), '{}') from public.antwoorden
          where code = p_code and item = p_item);
end $$;

create or replace function public.team_vrijgeven(p_code text, p_team text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_quizmaster() then raise exception 'Alleen de quizmaster mag dit'; end if;
  delete from public.team_toegang where code = p_code and team = p_team;
end $$;

create or replace function public.spel_verwijderen(p_code text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_quizmaster() then raise exception 'Alleen de quizmaster mag dit'; end if;
  delete from public.spellen where code = p_code;
end $$;

-- ---------- Rechten op de functies ----------

revoke execute on function
  public.is_quizmaster(), public.spel_ophalen(text, bigint), public.team_kiezen(text, text, text),
  public.antwoord_sturen(text, text, text, text, jsonb), public.spel_opslaan(text, jsonb, jsonb),
  public.spel_quizmaster(text), public.antwoorden_ophalen(text, text),
  public.team_vrijgeven(text, text), public.spel_verwijderen(text)
  from public, anon, authenticated;

grant execute on function
  public.spel_ophalen(text, bigint), public.team_kiezen(text, text, text),
  public.antwoord_sturen(text, text, text, text, jsonb)
  to anon, authenticated;

grant execute on function
  public.is_quizmaster(), public.spel_opslaan(text, jsonb, jsonb), public.spel_quizmaster(text),
  public.antwoorden_ophalen(text, text), public.team_vrijgeven(text, text), public.spel_verwijderen(text)
  to authenticated;

-- ---------- Besloten opslag voor items.json, foto's en fragmenten ----------

insert into storage.buckets (id, name, public) values ('quiz', 'quiz', false)
  on conflict (id) do update set public = false;

drop policy if exists "Quizmaster beheert quizbestanden" on storage.objects;
create policy "Quizmaster beheert quizbestanden" on storage.objects
  for all to authenticated
  using (bucket_id = 'quiz' and public.is_quizmaster())
  with check (bucket_id = 'quiz' and public.is_quizmaster());
