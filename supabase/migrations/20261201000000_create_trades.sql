-- EDGELOG — personal trade journal
--
-- One row per execution, owned by exactly one authenticated user. Row Level
-- Security is the security boundary: the client never has to be trusted to
-- scope its own queries, and the anon key cannot read another user's rows.

create table if not exists public.trades (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid()
                  references auth.users (id) on delete cascade,

  pair          text        not null check (char_length(pair) between 3 and 16),
  direction     text        not null check (direction in ('long', 'short')),

  entry         numeric(18, 8) not null check (entry > 0),
  exit          numeric(18, 8) not null check (exit > 0),
  stop          numeric(18, 8) not null check (stop > 0),
  take_profit   numeric(18, 8)          check (take_profit is null or take_profit > 0),

  lots          numeric(10, 4) not null default 1 check (lots > 0),
  risk_amount   numeric(14, 2) not null check (risk_amount > 0),

  session       text        not null check (session in ('Asia', 'London', 'New York')),
  setup         text        not null check (char_length(setup) between 1 and 80),
  notes         text        not null default '',

  traded_at     timestamptz not null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

comment on table public.trades is
  'EDGELOG journal entries. R multiple and P&L are derived client-side from prices.';

-- The journal always reads newest-first for one user.
create index if not exists trades_user_traded_at_idx
  on public.trades (user_id, traded_at desc);

-- Keep updated_at honest regardless of which client writes the row.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trades_touch_updated_at on public.trades;
create trigger trades_touch_updated_at
  before update on public.trades
  for each row
  execute function public.touch_updated_at();

alter table public.trades enable row level security;

drop policy if exists "trades_select_own" on public.trades;
create policy "trades_select_own"
  on public.trades for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "trades_insert_own" on public.trades;
create policy "trades_insert_own"
  on public.trades for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "trades_update_own" on public.trades;
create policy "trades_update_own"
  on public.trades for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "trades_delete_own" on public.trades;
create policy "trades_delete_own"
  on public.trades for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Anonymous visitors (the public demo) must never reach this table.
revoke all on public.trades from anon;
grant select, insert, update, delete on public.trades to authenticated;

-- Supabase's default privileges also hand out truncate/references/trigger to
-- authenticated. None of them are reachable through PostgREST, but truncate
-- would bypass RLS, so drop them and leave only row-scoped DML.
revoke truncate, references, trigger on public.trades from authenticated;
