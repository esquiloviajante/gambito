create table if not exists public.gambito_sync_limits (
  user_id uuid primary key references auth.users (id) on delete cascade,
  window_started_at timestamptz not null default now(),
  calls integer not null default 0 check (calls >= 0)
);

alter table public.gambito_sync_limits enable row level security;
revoke all on table public.gambito_sync_limits from anon, authenticated;

create or replace function public.sync_gambito_user_data(_items jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  account_id uuid := auth.uid();
  changed_rows integer;
  sync_calls integer;
  batch_bytes bigint;
  stored_bytes bigint;
  stored_rows bigint;
  new_rows bigint;
begin
  if account_id is null then
    raise exception 'Authentication required';
  end if;

  if jsonb_typeof(_items) is distinct from 'array' then
    raise exception 'Records must be provided as a JSON array';
  end if;

  if jsonb_array_length(_items) > 100
    or octet_length(_items::text) > 524288 then
    raise exception 'A batch exceeds the permitted size';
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
            or (item ->> 'client_updated_at')::numeric >
              floor(extract(epoch from clock_timestamp()) * 1000)::numeric + 300000
        else true
      end
      or octet_length((item -> 'payload')::text) > 262144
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
      or (
        (item -> 'payload') ? 'deleted'
        and jsonb_typeof(item -> 'payload' -> 'deleted') is distinct from 'boolean'
      )
  ) then
    raise exception 'The batch contains an invalid record';
  end if;

  if exists (
    select 1
    from jsonb_array_elements(_items) as records(item)
    group by item ->> 'collection', item ->> 'record_id'
    having count(*) > 1
  ) then
    raise exception 'The batch contains duplicate records';
  end if;

  insert into public.gambito_sync_limits (user_id, window_started_at, calls)
  values (account_id, clock_timestamp(), 1)
  on conflict (user_id) do update
  set
    calls = case
      when public.gambito_sync_limits.window_started_at <= clock_timestamp() - interval '1 minute'
        then 1
      else public.gambito_sync_limits.calls + 1
    end,
    window_started_at = case
      when public.gambito_sync_limits.window_started_at <= clock_timestamp() - interval '1 minute'
        then clock_timestamp()
      else public.gambito_sync_limits.window_started_at
    end
  where public.gambito_sync_limits.window_started_at <= clock_timestamp() - interval '1 minute'
    or public.gambito_sync_limits.calls < 60
  returning calls into sync_calls;

  if sync_calls is null then
    raise exception 'Sync rate limit exceeded';
  end if;

  select count(*), coalesce(sum(pg_column_size(payload)), 0)
  into stored_rows, stored_bytes
  from public.gambito_user_data
  where user_id = account_id;

  select
    count(*) filter (where existing.user_id is null),
    coalesce(sum(
      case
        when existing.user_id is null then pg_column_size(item -> 'payload')
        else greatest(
          pg_column_size(item -> 'payload') - pg_column_size(existing.payload),
          0
        )
      end
    ), 0)
  into new_rows, batch_bytes
  from jsonb_array_elements(_items) as records(item)
  left join public.gambito_user_data as existing
    on existing.user_id = account_id
    and existing.collection = item ->> 'collection'
    and existing.record_id = item ->> 'record_id';

  if stored_rows + new_rows > 50000
    or stored_bytes + batch_bytes > 104857600 then
    raise exception 'Account storage limit exceeded (50,000 records / 100 MiB)';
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
    account_id,
    item ->> 'collection',
    item ->> 'record_id',
    item -> 'payload',
    (item ->> 'client_updated_at')::bigint,
    clock_timestamp()
  from jsonb_array_elements(_items) as records(item)
  on conflict (user_id, collection, record_id)
  do update set
    payload = excluded.payload,
    client_updated_at = excluded.client_updated_at,
    updated_at = clock_timestamp()
  where public.gambito_user_data.client_updated_at <= excluded.client_updated_at;

  get diagnostics changed_rows = row_count;
  return changed_rows;
end;
$$;

revoke all on function public.sync_gambito_user_data(jsonb) from public, anon;
grant execute on function public.sync_gambito_user_data(jsonb) to authenticated;

create or replace function public.delete_gambito_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  account_id uuid := auth.uid();
begin
  if account_id is null then
    raise exception 'Authentication required';
  end if;

  delete from auth.users where id = account_id;
  if not found then
    raise exception 'Account not found';
  end if;
end;
$$;

revoke all on function public.delete_gambito_account() from public, anon;
grant execute on function public.delete_gambito_account() to authenticated;
