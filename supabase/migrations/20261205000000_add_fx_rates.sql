create table if not exists public.fx_rates (
  id uuid primary key default gen_random_uuid(),
  base_currency text not null,
  quote_currency text not null,
  rate numeric(24, 10) not null,
  source text not null default 'market',
  observed_at timestamptz not null default now(),
  fetched_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint fx_rates_currency_code check (
    base_currency ~ '^[A-Z]{3}$' and quote_currency ~ '^[A-Z]{3}$'
  ),
  constraint fx_rates_distinct_pair check (base_currency <> quote_currency),
  constraint fx_rates_positive check (rate > 0),
  constraint fx_rates_pair_unique unique (base_currency, quote_currency)
);

comment on table public.fx_rates is
  'Latest cached FX rates refreshed periodically by the fx-rates Edge Function. Readable by the browser, writable only by service role.';

create index if not exists fx_rates_fetched_at_idx on public.fx_rates (fetched_at desc);

alter table public.fx_rates enable row level security;

revoke all on table public.fx_rates from anon, authenticated;
grant select on table public.fx_rates to anon, authenticated;
grant all on table public.fx_rates to service_role;

drop policy if exists "FX rates are publicly readable" on public.fx_rates;
create policy "FX rates are publicly readable"
  on public.fx_rates
  for select
  to anon, authenticated
  using (true);

drop trigger if exists fx_rates_set_updated_at on public.fx_rates;
create trigger fx_rates_set_updated_at
  before update on public.fx_rates
  for each row
  execute function public.set_updated_at();
