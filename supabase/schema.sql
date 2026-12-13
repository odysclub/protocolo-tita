-- Protocolo Titã · Quiz
-- Cole tudo isso no Supabase: menu "SQL Editor" → "New query" → Run.

-- 1) Pessoas que chegaram até o contato
create table if not exists public.quiz_leads (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  session_id      text,
  nome            text check (char_length(nome) <= 80),
  whatsapp        text check (char_length(whatsapp) <= 20),
  whatsapp_optin  boolean not null default false,
  nivel           text,
  indice          int,
  potencial       int,
  respostas       jsonb not null default '{}'::jsonb check (pg_column_size(respostas) < 4000),
  utm             jsonb not null default '{}'::jsonb check (pg_column_size(utm) < 2000),
  user_agent      text
);

-- 2) Cada etapa vista e cada clique no checkout (pra ver onde as pessoas saem)
create table if not exists public.quiz_events (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  session_id  text,
  event       text not null check (char_length(event) <= 40),
  step        int,
  meta        jsonb not null default '{}'::jsonb check (pg_column_size(meta) < 1000)
);
create index if not exists quiz_events_event_step on public.quiz_events (event, step);
create index if not exists quiz_leads_created on public.quiz_leads (created_at desc);

-- 3) Segurança: o site (chave "anon") só consegue GRAVAR. Ninguém consegue LER pelo site.
alter table public.quiz_leads  enable row level security;
alter table public.quiz_events enable row level security;

drop policy if exists "site pode gravar leads"   on public.quiz_leads;
drop policy if exists "site pode gravar eventos" on public.quiz_events;
create policy "site pode gravar leads"   on public.quiz_leads  for insert to anon with check (true);
create policy "site pode gravar eventos" on public.quiz_events for insert to anon with check (true);

revoke all on public.quiz_leads, public.quiz_events from anon, authenticated;
grant insert on public.quiz_leads, public.quiz_events to anon;
grant usage on all sequences in schema public to anon;

-- Pra VER os dados: Table Editor do Supabase (você logado no painel).
-- Funil (quantas pessoas viram cada etapa), se quiser rodar:
--   select step, count(distinct session_id) pessoas from quiz_events where event='step' group by step order by step;
