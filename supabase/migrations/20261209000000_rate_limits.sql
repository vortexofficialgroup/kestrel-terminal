-- Per-caller request budget for the paid AI Edge Functions (Tavily, Gemini,
-- Deepgram, SerpAPI). Only the service role can touch it; the browser never does.
create table if not exists public.rate_limits (
  bucket text not null,
  window_start timestamptz not null,
  hits integer not null default 0,
  primary key (bucket, window_start)
);

alter table public.rate_limits enable row level security;
revoke all on table public.rate_limits from anon, authenticated;

comment on table public.rate_limits is
  'Request counters for Edge Function rate limiting. Written only by consume_rate_limit().';

-- Adds one hit to `bucket` in the current fixed window and reports whether the
-- caller is still within `max_hits`. Old windows are pruned opportunistically.
create or replace function public.consume_rate_limit(
  bucket text,
  max_hits integer,
  window_seconds integer
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  current_window timestamptz :=
    to_timestamp(floor(extract(epoch from now()) / window_seconds) * window_seconds);
  total integer;
begin
  insert into public.rate_limits as r (bucket, window_start, hits)
  values (consume_rate_limit.bucket, current_window, 1)
  on conflict (bucket, window_start) do update set hits = r.hits + 1
  returning r.hits into total;

  if random() < 0.02 then
    delete from public.rate_limits where window_start < now() - interval '2 days';
  end if;

  return total <= max_hits;
end;
$$;

revoke all on function public.consume_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text, integer, integer) to service_role;
