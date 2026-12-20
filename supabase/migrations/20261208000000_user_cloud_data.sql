create table if not exists public.gambito_user_data (
  user_id uuid not null references auth.users (id) on delete cascade,
  collection text not null check (
    collection in ('accounts', 'games', 'analyses', 'puzzles', 'plog', 'preferences')
  ),
  record_id text not null check (char_length(record_id) between 1 and 512),
  payload jsonb not null,
  client_updated_at bigint not null default 0 check (client_updated_at >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, collection, record_id)
);

alter table public.gambito_user_data enable row level security;

revoke all on table public.gambito_user_data from anon, authenticated;
grant select on table public.gambito_user_data to authenticated;

drop policy if exists "Users can read their own Gambito data"
  on public.gambito_user_data;
create policy "Users can read their own Gambito data"
  on public.gambito_user_data
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.sync_gambito_user_data(_items jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  changed_rows integer;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if jsonb_typeof(_items) is distinct from 'array' then
    raise exception 'Records must be provided as a JSON array';
  end if;

  if jsonb_array_length(_items) > 100 then
    raise exception 'A batch cannot contain more than 100 records';
  end if;

  if exists (
    select 1
    from jsonb_array_elements(_items) as records(item)
    where jsonb_typeof(item) is distinct from 'object'
      or item ->> 'collection' is null
      or item ->> 'collection' not in (
        'accounts', 'games', 'analyses', 'puzzles', 'plog', 'preferences'
      )
      or jsonb_typeof(item -> 'payload') is distinct from 'object'
      or item ->> 'record_id' is null
      or char_length(item ->> 'record_id') not between 1 and 512
      or case
        when coalesce(item ->> 'client_updated_at', '') ~ '^[0-9]{1,16}$'
          then (item ->> 'client_updated_at')::numeric > 9007199254740991
        else true
      end
      or (
        item ->> 'collection' in ('accounts', 'games', 'analyses', 'puzzles', 'plog')
        and (item -> 'payload' ->> 'id') is distinct from item ->> 'record_id'
      )
      or (
        item ->> 'collection' = 'preferences'
        and (
          item -> 'payload' ->> 'key' is null
          or item -> 'payload' ->> 'key' not in ('gb.follow', 'gb.opn')
          or (
            (item -> 'payload' ->> 'key' = 'gb.follow' and item ->> 'record_id' <> 'follows')
            or (item -> 'payload' ->> 'key' = 'gb.opn' and item ->> 'record_id' <> 'openings')
          )
        )
      )
  ) then
    raise exception 'The batch contains an invalid record';
  end if;

  insert into public.gambito_user_data (
    user_id,
    collection,
    record_id,
    payload,
    client_updated_at,
    updated_at
  )
  select
    (select auth.uid()),
    item ->> 'collection',
    item ->> 'record_id',
    item -> 'payload',
    (item ->> 'client_updated_at')::bigint,
    now()
  from jsonb_array_elements(_items) as records(item)
  on conflict (user_id, collection, record_id)
  do update set
    payload = excluded.payload,
    client_updated_at = excluded.client_updated_at,
    updated_at = now()
  where public.gambito_user_data.client_updated_at <= excluded.client_updated_at;

  get diagnostics changed_rows = row_count;
  return changed_rows;
end;
$$;

revoke all on function public.sync_gambito_user_data(jsonb) from public, anon;
grant execute on function public.sync_gambito_user_data(jsonb) to authenticated;
