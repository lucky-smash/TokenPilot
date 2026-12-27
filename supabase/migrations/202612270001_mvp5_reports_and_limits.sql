create schema if not exists tokenpilot_private;
revoke all on schema tokenpilot_private from public, anon, authenticated;
grant usage on schema tokenpilot_private to service_role;

create table if not exists tokenpilot_private.api_rate_limits (
  scope text not null,
  subject_hash text not null,
  window_start timestamptz not null,
  hits integer not null check (hits > 0),
  primary key (scope, subject_hash)
);

create table if not exists tokenpilot_private.daily_llm_budget (
  utc_day date primary key,
  reserved_micros bigint not null default 0 check (reserved_micros >= 0)
);

create table if not exists public.report_snapshots (
  id uuid primary key,
  created_at timestamptz not null default now(),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object')
);

create table if not exists public.lead_submissions (
  report_id uuid primary key references public.report_snapshots(id) on delete cascade,
  email text not null check (length(email) between 3 and 254),
  company text null check (company is null or length(company) <= 120),
  role text null check (role is null or length(role) <= 120),
  monthly_spend_band text null check (
    monthly_spend_band is null or monthly_spend_band in ('under_50', '50_500', '500_2000', '2000_plus', 'prefer_not_to_say')
  ),
  intent text not null check (intent in ('report', 'price_alert')),
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table tokenpilot_private.api_rate_limits enable row level security;
alter table tokenpilot_private.daily_llm_budget enable row level security;
alter table public.report_snapshots enable row level security;
alter table public.lead_submissions enable row level security;

revoke all on all tables in schema tokenpilot_private from public, anon, authenticated;
grant select, insert, update, delete on all tables in schema tokenpilot_private to service_role;
revoke all on public.report_snapshots, public.lead_submissions from public, anon, authenticated;
grant select, insert on public.report_snapshots to service_role;
grant insert on public.lead_submissions to service_role;

create or replace function public.consume_api_rate_limit(
  p_scope text,
  p_subject_hash text,
  p_window_seconds integer,
  p_limit integer
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, tokenpilot_private
as $$
declare
  v_bucket_start timestamptz;
  v_hits integer;
  v_allowed boolean;
begin
  if p_scope not in ('workload_intake', 'report_submit')
    or p_subject_hash !~ '^[a-f0-9]{64}$'
    or p_window_seconds < 1
    or p_window_seconds > 86400
    or p_limit < 1
    or p_limit > 100 then
    raise exception 'invalid rate limit parameters';
  end if;

  v_bucket_start := to_timestamp(
    floor(extract(epoch from clock_timestamp()) / p_window_seconds) * p_window_seconds
  );

  insert into tokenpilot_private.api_rate_limits as existing (
    scope, subject_hash, window_start, hits
  ) values (
    p_scope, p_subject_hash, v_bucket_start, 1
  )
  on conflict (scope, subject_hash) do update
    set window_start = excluded.window_start,
        hits = case
          when existing.window_start = excluded.window_start then existing.hits + 1
          else 1
        end
    where existing.window_start <> excluded.window_start
       or existing.hits < p_limit
  returning hits into v_hits;
  v_allowed := found;

  if mod(floor(extract(epoch from clock_timestamp()))::bigint, 60) = 0 then
    delete from tokenpilot_private.api_rate_limits
    where window_start < clock_timestamp() - interval '48 hours';
  end if;

  return v_allowed;
end;
$$;

create or replace function public.reserve_daily_llm_budget(
  p_cost_micros bigint,
  p_cap_micros bigint
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, tokenpilot_private
as $$
declare
  v_utc_day date := (clock_timestamp() at time zone 'UTC')::date;
  v_reserved bigint;
begin
  if p_cost_micros < 1 or p_cap_micros < 1 or p_cost_micros > p_cap_micros then
    raise exception 'invalid LLM budget parameters';
  end if;

  insert into tokenpilot_private.daily_llm_budget (utc_day, reserved_micros)
  values (v_utc_day, 0)
  on conflict (utc_day) do nothing;

  update tokenpilot_private.daily_llm_budget
  set reserved_micros = reserved_micros + p_cost_micros
  where utc_day = v_utc_day
    and reserved_micros + p_cost_micros <= p_cap_micros
  returning reserved_micros into v_reserved;

  return found;
end;
$$;

create or replace function public.create_report_with_lead(
  p_report_id uuid,
  p_snapshot jsonb,
  p_email text,
  p_company text,
  p_role text,
  p_monthly_spend_band text,
  p_intent text,
  p_consent boolean
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, tokenpilot_private
as $$
begin
  if p_intent not in ('report', 'price_alert') or p_consent is distinct from true then
    raise exception 'invalid lead intent or missing consent';
  end if;

  insert into public.report_snapshots (id, snapshot)
  values (p_report_id, p_snapshot);

  insert into public.lead_submissions (
    report_id, email, company, role, monthly_spend_band, intent
  ) values (
    p_report_id, lower(trim(p_email)), nullif(trim(p_company), ''), nullif(trim(p_role), ''), p_monthly_spend_band, p_intent
  );

  return p_report_id;
end;
$$;

revoke all on function public.consume_api_rate_limit(text, text, integer, integer) from public, anon, authenticated;
revoke all on function public.reserve_daily_llm_budget(bigint, bigint) from public, anon, authenticated;
revoke all on function public.create_report_with_lead(uuid, jsonb, text, text, text, text, text, boolean) from public, anon, authenticated;
grant execute on function public.consume_api_rate_limit(text, text, integer, integer) to service_role;
grant execute on function public.reserve_daily_llm_budget(bigint, bigint) to service_role;
grant execute on function public.create_report_with_lead(uuid, jsonb, text, text, text, text, text, boolean) to service_role;
