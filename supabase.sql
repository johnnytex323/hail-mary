-- Hail Mary · "How you compare"
-- Paste this whole file into Supabase: SQL Editor → New query → Run.

create table if not exists public.drives (
  day        int  not null check (day between 1 and 1000),
  player     uuid not null,
  yards      int  not null check (yards between 0 and 100),
  picks      text[] not null check (array_length(picks, 1) = 5),
  created_at timestamptz not null default now(),
  primary key (day, player)
);

-- Players can add their own drive, but nobody can read or change rows directly.
alter table public.drives enable row level security;
grant insert on public.drives to anon;
drop policy if exists "add a drive" on public.drives;
create policy "add a drive" on public.drives for insert to anon with check (true);

-- The only thing the game can read: totals for one day.
create or replace function public.day_stats(d int)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'n',     (select count(*) from drives where day = d),
    'yards', (select coalesce(json_object_agg(yards, c), '{}'::json)
                from (select yards, count(*) c from drives where day = d group by yards) y),
    'picks', (select coalesce(json_agg(json_build_array(i, s, c)), '[]'::json)
                from (select i, picks[i] s, count(*) c
                        from drives, generate_series(1, 5) i
                       where day = d group by i, picks[i]) p)
  );
$$;
revoke all on function public.day_stats(int) from public;
grant execute on function public.day_stats(int) to anon;
