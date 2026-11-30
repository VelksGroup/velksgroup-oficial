-- Intended only for a dedicated, explicitly authorised editorial project.
create schema if not exists velks_editorial;

create table velks_editorial.members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('editor','publisher','reader'))
);
create table velks_editorial.store (
  id boolean primary key default true check (id),
  version bigint not null default 0,
  articles jsonb not null default '[]',
  policy jsonb not null default '{"releaseEnabled":false,"autopublish":false}'
);
insert into velks_editorial.store default values;
create table velks_editorial.audit (
  id bigint generated always as identity primary key,
  actor uuid not null,
  happened_at timestamptz not null default now(),
  event jsonb not null
);
alter table velks_editorial.members enable row level security;
alter table velks_editorial.store enable row level security;
alter table velks_editorial.audit enable row level security;
revoke all on schema velks_editorial from public, anon, authenticated;

create function public.velks_editorial_role() returns text
language sql stable security definer set search_path = ''
as $$ select role from velks_editorial.members where user_id = auth.uid() $$;
revoke all on function public.velks_editorial_role() from public;
grant execute on function public.velks_editorial_role() to authenticated;

create function public.velks_editorial_read() returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'version',case when public.velks_editorial_role() in ('editor','publisher') then version else 0 end,
    'state',jsonb_build_object(
      'policy',policy,
      'audit',case when coalesce(public.velks_editorial_role(),'') not in ('editor','publisher') then '[]'::jsonb else
        coalesce((select jsonb_agg(event || jsonb_build_object('actor',actor,'at',happened_at) order by id)
          from (select * from velks_editorial.audit order by id desc limit 250) latest),'[]'::jsonb) end,
      'articles',coalesce((select jsonb_agg(a)
        from jsonb_array_elements(articles) a
        where public.velks_editorial_role() in ('editor','publisher')
          or ((public.velks_editorial_role()='reader' or (policy->>'releaseEnabled')::boolean) and
            ((a->>'status' = 'published' and (a->>'publishedAt')::timestamptz <= now())
            or (a->>'status' = 'scheduled' and (policy->>'autopublish')::boolean
              and (a->>'scheduledAt')::timestamptz <= now())))), '[]'::jsonb)))
  from velks_editorial.store where id
$$;
revoke all on function public.velks_editorial_read() from public;
grant execute on function public.velks_editorial_read() to anon, authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('velks-editorial','velks-editorial',false,2000000,array['image/webp','image/jpeg','image/png']);

create function public.velks_editorial_cover_visible(filename text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists(select 1 from velks_editorial.store cross join lateral jsonb_array_elements(articles) a
    where (public.velks_editorial_role()='reader' or (policy->>'releaseEnabled')::boolean)
      and (a->'cover'->>'src' = '/insights-media/' || filename or a->'cover'->>'small' = '/insights-media/' || filename)
      and ((a->>'status' = 'published' and (a->>'publishedAt')::timestamptz <= now())
        or (a->>'status' = 'scheduled' and (policy->>'autopublish')::boolean and (a->>'scheduledAt')::timestamptz <= now())))
$$;
revoke all on function public.velks_editorial_cover_visible(text) from public;
grant execute on function public.velks_editorial_cover_visible(text) to anon, authenticated;
create policy "Editorial visible covers" on storage.objects for select to anon, authenticated
  using (bucket_id='velks-editorial' and public.velks_editorial_cover_visible(name));
create policy "Editorial editor covers" on storage.objects for select to authenticated
  using (bucket_id='velks-editorial' and public.velks_editorial_role() in ('editor','publisher'));
create policy "Editorial uploads" on storage.objects for insert to authenticated
  with check (bucket_id='velks-editorial' and public.velks_editorial_role() in ('editor','publisher')
    and name ~ '^[a-f0-9]{64}\.(webp|jpg|png)$');

create function public.velks_editorial_commit(expected bigint, article_data jsonb, next_policy jsonb, events jsonb)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  actor_role text := public.velks_editorial_role();
  current_row velks_editorial.store%rowtype;
begin
  if coalesce(actor_role,'') not in ('editor','publisher') then raise exception 'Editor role required' using errcode='42501'; end if;
  select * into current_row from velks_editorial.store where id for update;
  if expected is distinct from current_row.version then raise exception 'Editorial revision conflict'; end if;
  if (select count(*) from velks_editorial.audit where actor=auth.uid() and happened_at>now()-interval '1 minute') >= 40
    then raise exception 'Editorial rate limit'; end if;
  if jsonb_typeof(article_data) is distinct from 'array' or jsonb_array_length(article_data)>5000
    or octet_length(article_data::text)>30000000 or jsonb_typeof(events) is distinct from 'array'
    or jsonb_array_length(events) not between 1 and 5001
    or jsonb_typeof(next_policy->'releaseEnabled') is distinct from 'boolean'
    or jsonb_typeof(next_policy->'autopublish') is distinct from 'boolean'
    then raise exception 'Invalid editorial payload'; end if;
  if actor_role='editor' and (next_policy<>current_row.policy
    or exists ((select a from jsonb_array_elements(article_data) a where a->>'status'<>'draft')
      except (select a from jsonb_array_elements(current_row.articles) a where a->>'status'<>'draft'))
    or exists ((select a from jsonb_array_elements(current_row.articles) a where a->>'status'<>'draft')
      except (select a from jsonb_array_elements(article_data) a where a->>'status'<>'draft')))
    then raise exception 'Publisher role required' using errcode='42501'; end if;
  if exists (select 1 from jsonb_array_elements(article_data) a
    where coalesce(a->>'locale','') not in ('pt-PT','en','fr','es')
      or coalesce(a->>'status','') not in ('draft','scheduled','published','archived')
      or coalesce(a->>'slug','') !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
      or coalesce(a->>'groupId','') !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
      or length(coalesce(a->>'idempotencyKey','')) not between 1 and 180
      or (a->>'status'='scheduled' and a->>'scheduledAt' is null)
      or (a->>'status'='published' and a->>'publishedAt' is null)
      or (a->>'status' in ('published','scheduled') and a->'cover'->>'src' like '/insights-media/%'
        and not exists(select 1 from storage.objects o where o.bucket_id='velks-editorial'
          and '/insights-media/' || o.name = a->'cover'->>'src')))
    then raise exception 'Invalid article state'; end if;
  if exists (select 1 from jsonb_array_elements(article_data) a group by a->>'locale',a->>'slug' having count(*)>1)
    or exists (select 1 from jsonb_array_elements(article_data) a group by a->>'locale',a->>'groupId' having count(*)>1)
    or exists (select 1 from jsonb_array_elements(article_data) a group by a->>'idempotencyKey' having count(*)>1)
    then raise exception 'Duplicate editorial identity'; end if;
  update velks_editorial.store set articles=article_data, policy=next_policy, version=version+1 where id;
  insert into velks_editorial.audit(actor,event)
    select auth.uid(), jsonb_build_object('action',e->>'action','groupId',e->>'groupId',
      'locale',e->>'locale','revision',e->'revision') from jsonb_array_elements(events) e;
end $$;
revoke all on function public.velks_editorial_commit(bigint,jsonb,jsonb,jsonb) from public;
grant execute on function public.velks_editorial_commit(bigint,jsonb,jsonb,jsonb) to authenticated;
