-- Protocolo Titã · Central de admin
-- Rode DEPOIS do schema.sql. SQL Editor → New query → cole tudo → Run.

-- 1) Quem pode entrar no painel (troque/adicione e-mails aqui)
create table if not exists public.quiz_admins (email text primary key);
alter table public.quiz_admins enable row level security;   -- sem política: ninguém lê direto
revoke all on public.quiz_admins from anon, authenticated;
insert into public.quiz_admins (email) values
  ('dennys.mapa@gmail.com'),
  ('karlosmelo003@gmail.com')
on conflict do nothing;

create or replace function public.is_quiz_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.quiz_admins
                 where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
revoke all on function public.is_quiz_admin() from public, anon;
grant execute on function public.is_quiz_admin() to authenticated;

-- 2) Admin logado pode LER os dados (o site público continua só gravando)
drop policy if exists "admin lê leads"   on public.quiz_leads;
drop policy if exists "admin lê eventos" on public.quiz_events;
create policy "admin lê leads"   on public.quiz_leads  for select to authenticated using (public.is_quiz_admin());
create policy "admin lê eventos" on public.quiz_events for select to authenticated using (public.is_quiz_admin());
grant select on public.quiz_leads, public.quiz_events to authenticated;

-- 3) Números do painel (calculados no banco, então são reais e rápidos)
create or replace function public.quiz_admin_stats(p_from timestamptz default null, p_to timestamptz default null)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  if not public.is_quiz_admin() then
    raise exception 'sem permissão' using errcode = '42501';
  end if;

  with ev as (
    select * from quiz_events
    where (p_from is null or created_at >= p_from) and (p_to is null or created_at < p_to)
  ), ld as (
    select * from quiz_leads
    where (p_from is null or created_at >= p_from) and (p_to is null or created_at < p_to)
  ), steps as (
    select step, count(distinct session_id)::int n
    from ev where event = 'step' and step is not null group by step
  ), clicks as (
    select distinct session_id from ev where event = 'checkout_click'
  ), leadsess as (
    select distinct session_id from ld
  ), org as (
    select distinct on (session_id) session_id,
           coalesce(nullif(meta->'utm'->>'utm_source',''), 'direto')  src,
           coalesce(nullif(meta->'utm'->>'utm_campaign',''), '-')     camp
    from ev where event = 'step' and step = 0
    order by session_id, created_at
  ), dv as (
    select (created_at at time zone 'America/Recife')::date d, count(distinct session_id)::int v
    from ev where event = 'step' and step = 0 group by 1
  ), dl as (
    select (created_at at time zone 'America/Recife')::date d, count(*)::int l from ld group by 1
  ), dc as (
    select (created_at at time zone 'America/Recife')::date d, count(distinct session_id)::int c
    from ev where event = 'checkout_click' group by 1
  ), days as (
    select d from dv union select d from dl union select d from dc
  ), ans as (
    select k as q, v as val, count(*)::int n
    from ld, jsonb_each_text(respostas) as e(k, v)
    where k in ('obj','area','idade','corpo','exp','local','dias','tempo','alim','obst','comp')
    group by k, v
    union all
    select 'tentou', t, count(*)::int from ld, jsonb_array_elements_text(coalesce(respostas->'tentou','[]'::jsonb)) t group by t
    union all
    select 'nivel', nivel, count(*)::int from ld where nivel is not null group by nivel
  )
  select jsonb_build_object(
    'totals', jsonb_build_object(
      'visitors',  coalesce((select n from steps where step = 0), 0),
      'leads',     (select count(*)::int from ld),
      'leads_whatsapp', (select count(*)::int from ld where whatsapp is not null and whatsapp <> ''),
      'optin',     (select count(*)::int from ld where whatsapp_optin),
      'clicks',    (select count(*)::int from clicks),
      'indice_medio', (select round(avg(indice))::int from ld),
      'online',    (select count(distinct session_id)::int from quiz_events where created_at > now() - interval '5 minutes')
    ),
    'steps', coalesce((select jsonb_agg(jsonb_build_object('step', step, 'n', n) order by step) from steps), '[]'::jsonb),
    'daily', coalesce((select jsonb_agg(jsonb_build_object(
                'day', days.d, 'visitors', coalesce(dv.v,0), 'leads', coalesce(dl.l,0), 'clicks', coalesce(dc.c,0)) order by days.d)
              from days left join dv using (d) left join dl using (d) left join dc using (d)), '[]'::jsonb),
    'origins', coalesce((select jsonb_agg(x order by (x->>'visitors')::int desc) from (
                select jsonb_build_object('src', org.src, 'camp', org.camp,
                       'visitors', count(*)::int,
                       'leads',  count(leadsess.session_id)::int,
                       'clicks', count(clicks.session_id)::int) x
                from org
                left join leadsess on leadsess.session_id = org.session_id
                left join clicks   on clicks.session_id   = org.session_id
                group by org.src, org.camp
                order by count(*) desc limit 30) o), '[]'::jsonb),
    'answers', coalesce((select jsonb_agg(jsonb_build_object('q', q, 'val', val, 'n', n)) from ans), '[]'::jsonb)
  ) into r;
  return r;
end $$;
revoke all on function public.quiz_admin_stats(timestamptz, timestamptz) from public, anon;
grant execute on function public.quiz_admin_stats(timestamptz, timestamptz) to authenticated;
